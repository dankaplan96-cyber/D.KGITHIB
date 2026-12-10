// CLUTTER-613, page side (tests/clutter613.mjs): what stands in one area, and its pictures. window.CL.
//   CL.collect(id)            the area's placed pieces: the placement recorder's (tests/lib/placerec.js, placecollect.js,
//                             placeout.js: named by their maker, with their drawn footprint) and what is placed after
//                             the build from a list, which the recorder cannot name: the street dressing's items
//                             (W.cityDress.items), the givers (W.givers / R.givers), DRESS-139's and NATURE-142's
//                             pieces (R.dress139.placed, R.nature142.placed) — each with its own collider's footprint
//   CL.people(id)             the people there and their stops (after CL.enter)
//   CL.shot(id, spot)         the play camera's view with Twinsen put by the spot, and a nearer look with the pieces
//                             outlined (red: the finding's own, yellow: its partner's) → two JPEG data URLs
//   CL.overview(id, box, pts) the area from straight above (fog off) and each point's pixel
// Evidence: automated runtime only (SwiftShader).
(() => {
  const G = game, PH = G.physics, CL = (window.CL = {});
  const r3 = (v) => Math.round(v * 1000) / 1000;
  let THREE = null;
  CL.init = async () => { THREE = await import('three'); await PLACE.init(); PLACE.recover = true; };
  const colHull = (c) => {
    if (c.type === 'cyl') { const h = []; for (let i = 0; i < 10; i++) { const a = i / 10 * Math.PI * 2; h.push([r3(c.x + Math.cos(a) * c.r), r3(c.z + Math.sin(a) * c.r)]); } return h; }
    const cs = Math.cos(c.rot || 0), sn = Math.sin(c.rot || 0), out = [];
    for (const [sx, sz] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) { const lx = sx * c.hw, lz = sz * c.hd; out.push([r3(c.x + lx * cs + lz * sn), r3(c.z - lx * sn + lz * cs)]); }
    return out;
  };
  // the ground under a point, not counting a brick higher than yMax (a piece's own collider)
  const groundUnder = (x, z, yMax) => {
    let g = PH.terrain.heightAt(x, z);
    for (const c of PH.near(x, z)) { if (!c.enabled || c.noStand || c.top > yMax || c.top <= g) continue; if (PH._inside(c, x, z, 0.06)) g = c.top; }
    return g;
  };
  CL.areas = () => ['citadel', ...G.regions.of.keys()].map((id) => { const c = id === 'citadel' ? { outdoor: true } : G.regions.centreOf(id); return { id, outdoor: !!c?.outdoor, group: id === 'citadel' ? 'citadel' : G.regions.of.get(id) }; });
  CL.build = async (id) => { if (id !== 'citadel') await G.regions.buildAsync([id], 'clutter613'); return id === 'citadel' || !!G.regions.built(id); };
  CL.collect = async (id) => {
    const D = PLACE.collect([id])[id]; if (!D) return { err: 'not built' };
    if (D.outdoor || /^p68_/.test(id)) D.out = (await PLACE.collectOut([id]))[id];   // (part 6: Principal Island's rooms are furnished from its kits, outside props.js's Kit)
    const R = id === 'citadel' ? null : G.rooms[id], W = G.world, extra = [];
    const own = (x, z) => { let best = null, bd = 0.3; for (const c of PH.near(x, z)) { if (c.enabled === false || c.fill) continue; const d = Math.hypot(c.x - x, c.z - z); if (d < bd) { bd = d; best = c; } } return best; };
    const push = (kind, src, x, z, o = {}) => {
      if (!Number.isFinite(x) || !Number.isFinite(z)) return;
      const c = own(x, z), r = o.r ?? 0.35;
      const hull = c ? colHull(c) : colHull({ type: 'cyl', x, z, r });
      const top = c ? c.top : null, g = groundUnder(x, z, (top ?? 1e9) - 0.15);
      extra.push({ kind, src, x: r3(x), z: r3(z), hull, g: r3(g), top: top == null ? null : r3(top), col: !!c, solid: o.solid !== false, path: id === 'citadel' && W.pathDist ? r3(W.pathDist(x, z)) : undefined });
    };
    if (D.outdoor) {
      if (id === 'citadel') for (const it of W.cityDress?.items || []) push(it.name, 'citydress', it.x, it.z, { r: it.r ?? Math.max(it.hw || 0.3, it.hd || 0.3) });
      for (const gv of (id === 'citadel' ? W.givers : R?.givers) || []) push('giver:' + (gv.kind || gv.id || ''), 'giver', gv.x, gv.z, { r: 0.4 });
      for (const p of R?.dress139?.placed || []) push(p.name, 'dress139', p.x, p.z);
      for (const p of R?.nature142?.placed || []) push(p.name, 'nature142', p.x, p.z, { solid: !!p.solid });
    }
    D.extra = extra;
    D.givers = ((id === 'citadel' ? W.givers : R?.givers) || []).map((gv) => ({ id: gv.id, x: r3(gv.x), z: r3(gv.z) }));
    D.dressed = R ? { dress139: R.dress139?.placed?.length ?? null, nature142: R.nature142?.placed?.length ?? null } : { cityDress: W.cityDress?.items?.length ?? null };
    // every collider of the area (the position truth): a room's own; outdoors those within the pieces' reach
    if (D.outdoor) {
      const ps = [...(D.out?.pieces || []).map((p) => p.mid), ...extra.map((e) => [e.x, e.z])].filter(([x, z]) => Number.isFinite(x) && Number.isFinite(z));
      let x0 = 1e9, z0 = 1e9, x1 = -1e9, z1 = -1e9; for (const [x, z] of ps) { x0 = Math.min(x0, x); z0 = Math.min(z0, z); x1 = Math.max(x1, x); z1 = Math.max(z1, z); }
      D.box = ps.length ? [r3(x0), r3(z0), r3(x1), r3(z1)] : null;
      D.allCols = PH.colliders.filter((c) => c.enabled !== false && !c.fill && c.x > x0 - 6 && c.x < x1 + 6 && c.z > z0 - 6 && c.z < z1 + 6)
        .map((c) => ({ t: c.type, x: r3(c.x), z: r3(c.z), hw: c.hw, hd: c.hd, r: c.r, rot: c.rot || 0, top: r3(c.top), bottom: r3(c.bottom ?? -50), g: r3(PH.terrain.heightAt(c.x, c.z)), st: !!c.seeThrough, ns: !!c.noStand, blk: !!c.block }));
    } else {
      const b = D.bounds?.length ? D.bounds : null;
      D.box = b ? [Math.min(...b.map((q) => q.x0)), Math.min(...b.map((q) => q.z0)), Math.max(...b.map((q) => q.x1)), Math.max(...b.map((q) => q.z1))].map(r3) : null;
    }
    return D;
  };
  CL.enter = (id) => {
    if (id === 'citadel') { if (G.room) G.exitRoom({ x: G.world.well.x + 4, z: G.world.well.z + 4, a: 0 }, true, true); } else if (G.room?.id !== id) G.enterRoom(id, null, true, true);
    G.doorCool = 999; G.step(0.2);
    return G.room?.id ?? 'citadel';
  };
  // (part 4, after CL.enter: what this state shows) the recorded pieces whose group, or a group above it short of the
  // area's own, is hidden (the story's shown/hidden pieces; a single hidden mesh inside a piece is not seen), and the
  // area's colliders switched off. Outdoors tests/lib/placeout.js already leaves hidden meshes out (D.out.skipped).
  CL.vis = (id) => {
    const root = id === 'citadel' ? G.world?.root : G.rooms[id]?.group, hid = [];
    for (const f of globalThis.__PLACE_REC?.frames || []) {
      let inArea = false, off = false;
      for (let p = f.kit?.group; p; p = p.parent) { if (p === root) { inArea = true; break; } if (p.visible === false) off = true; }
      if (inArea && off) hid.push(f.i);
    }
    const R = id === 'citadel' ? null : G.rooms[id];
    const colsOff = (R?.colliders || []).filter((c) => c.enabled === false).map((c) => [r3(c.x), r3(c.z)]);
    return { hid, colsOff };
  };
  CL.people = (id) => {
    const h = G.hero.pos, out = [];
    for (const a of G.npcs || []) {
      if (a.present === false || !a.pos) continue;
      const st = (a.stops || []).filter((s) => Number.isFinite(s?.x)).map((s) => [r3(s.x), r3(s.z)]);
      if ((G.room ? a.room === G.room.id || a.def?.room === G.room.id : !a.def?.room) || Math.hypot(a.pos.x - h.x, a.pos.z - h.z) < 60) out.push({ id: a.def?.id || a.id, x: r3(a.pos.x), z: r3(a.pos.z), stops: st, room: a.def?.room || null });
    }
    return out;
  };
  const grab = () => G.renderer.renderer.domElement.toDataURL('image/jpeg', 0.82);
  // the open side of a spot: away from the nearest building (a tall, large collider within 9 m), so neither view is
  // taken through a roof; null where nothing tall is near
  CL.openSide = (x, z) => {
    const g = PH.terrain.heightAt(x, z); let best = null, bd = 9;
    for (const c of PH.colliders) {
      if (c.enabled === false || c.fill || c.seeThrough || c.top - Math.max(c.bottom ?? -50, g) < 2.4) continue;
      if (c.type === 'box' ? Math.max(c.hw, c.hd) < 1.5 : c.r < 1.5) continue;
      const d = Math.hypot(c.x - x, c.z - z) - (c.type === 'box' ? Math.min(c.hw, c.hd) : c.r); if (d < bd) { bd = d; best = c; }
    }
    if (!best) return null;
    const dx = x - best.x, dz = z - best.z, L = Math.hypot(dx, dz); return L < 0.05 ? null : [dx / L, dz / L];
  };
  CL.shot = (id, s) => {
    const dir = s.dir || (G.regions.centreOf(id)?.outdoor || id === 'citadel' ? CL.openSide(s.x, s.z) : null);
    let at = s.at || null;
    if (!at && dir) for (const d of [2.2, 1.6, 3, 3.8]) {   // (Twinsen on the open side, where there is free ground)
      const x = s.x + dir[0] * d, z = s.z + dir[1] * d, y = PH.groundAt(x, z, (Number.isFinite(s.y) ? s.y : G.hero.pos.y) + 1.5);
      if (Number.isFinite(y) && !PH.blockedAt(x, z, y + 0.3, 0.4) && (!Number.isFinite(s.y) || Math.abs(y - s.y) < 1.5)) { at = [+x.toFixed(2), +z.toFixed(2)]; break; }
    }
    at = PLACE.stage(id, [s.x, s.z], at);
    if (!at) CL.enter(id);   // (no free floor by it: the hero left where he is)
    G.renderer.render();
    const play = grab();
    const close = PLACE.close([s.x, s.z], s.outlines || [], s.span || 3.6, dir);
    return { at, play, close, dir };
  };
  CL.overview = (id, box, pts, tilt = 0, zoom = 1) => {
    CL.enter(id);
    const cam = G.camera, gp = cam.position.clone(), gq = cam.quaternion.clone(), far = cam.far, fog = G.scene.fog, up = cam.up.clone();
    const cx = (box[0] + box[2]) / 2, cz = (box[1] + box[3]) / 2, dx = box[2] - box[0] + 4, dz = box[3] - box[1] + 4;
    const y0 = Number.isFinite(box[4]) ? box[4] : PH.groundAt(cx, cz, G.hero.pos.y + 3);
    const t = Math.tan((cam.fov || 40) * Math.PI / 360), H = Math.max(dz / 2 / t, dx / 2 / t / cam.aspect) * 1.04 * zoom;
    G.scene.fog = null; cam.far = Math.max(far, H * 3 + 200); cam.updateProjectionMatrix();
    cam.up.set(0, 0, -1); cam.position.set(cx, (Number.isFinite(y0) ? y0 : 0) + H, cz + H * tilt); cam.lookAt(cx, Number.isFinite(y0) ? y0 : 0, cz); cam.updateMatrixWorld();
    const hv = G.hero.rig?.root?.visible; if (G.hero.rig?.root) G.hero.rig.root.visible = false;
    G.renderer.render();
    const url = grab(), W = G.renderer.renderer.domElement.width, Hh = G.renderer.renderer.domElement.height, v = new THREE.Vector3();
    const px = pts.map(([x, z, y]) => { v.set(x, Number.isFinite(y) ? y : (Number.isFinite(y0) ? y0 : 0), z).project(cam); return [Math.round((v.x + 1) / 2 * W), Math.round((1 - v.y) / 2 * Hh)]; });
    if (G.hero.rig?.root) G.hero.rig.root.visible = hv;
    G.scene.fog = fog; cam.far = far; cam.up.copy(up); cam.updateProjectionMatrix(); cam.position.copy(gp); cam.quaternion.copy(gq); cam.updateMatrixWorld();
    return { url, px, size: [W, Hh] };
  };
})();
