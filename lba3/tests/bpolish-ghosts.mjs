// BPOLISH (WORLD-POLISH §3, Ballastra): blockers with nothing drawn on them. Every collider of a Ballastra area that
// stops a walker (physics.stops at the floor beside it) is looked at through the drawn scene: a ray down onto its top
// and four rays in at its sides (THREE.Raycaster over the visible meshes). One with no visible surface at its top or on
// its sides is listed with its size, place and the floor beside it: the list to check by eye (a rail over water may be
// meant). STATES=a,b (tests/lib/bpolish-states.mjs; default arrive,after); ONLY=area,…; QS='&bpolish=old'.
// Lists only, judges nothing. Automated runtime only (SwiftShader).
import { launch, open, menu } from './lib/boot.mjs';
import { BASE, ALL_STATES } from './lib/bpolish-states.mjs';
const { browser, page } = await launch({ width: 640, height: 360 });
const ev = (f, a) => page.evaluate(f, a);
await open(page, '?nocine' + (process.env.QS || ''));
await menu(page, 'new');
const want = (process.env.STATES || 'arrive,after').split(',');
const AREAS = (process.env.ONLY || 'ballastra,bl_shed,bl_arches,bl_oren,bl_mags,bl_pump,bl_cradles,bl_gardens,bl_tunnel,bl_kiln,bl_house').split(',');
for (const [name, key, F] of ALL_STATES.filter(([n]) => want.includes(n))) {
  const out = await ev(async ([F, key, AREAS]) => {
    const G = game, PH = G.physics, f = G.flags, THREE = await import('three');
    for (const k of Object.keys(f)) if (/^(bl_|bh_|wk_|nwb_|ep_bl|fx_wl)/.test(k)) delete f[k];
    Object.assign(f, F, { chapterKey: key }); delete f.exp_base;
    G.story.applyFlags(); G.step(0.2);
    await G.regions.buildAsync(AREAS, 'bpolish');
    G.story.applyFlags(); G.step(0.2);
    const rc = new THREE.Raycaster(), res = {};
    const vis = (o) => { for (let q = o; q; q = q.parent) if (!q.visible) return false; const m = Array.isArray(o.material) ? o.material[0] : o.material; return !(m && (m.visible === false || (m.transparent && m.opacity < 0.05) || m.colorWrite === false)); };
    for (const id of AREAS) {
      G.enterRoom(id, null, true, true); G.step(0.2);
      const R = G.room; if (R?.id !== id) { res[id] = { err: 'not entered' }; continue; }
      const C = R.center || R.group?.position;
      const meshes = []; G.scene.traverse((o) => { if ((o.isMesh || o.isInstancedMesh) && vis(o) && o.geometry) meshes.push(o); });
      const inArea = (c) => R.bounds?.length ? R.bounds.some((b) => c.x >= b.x0 - 1 && c.x <= b.x1 + 1 && c.z >= b.z0 - 1 && c.z <= b.z1 + 1) : Math.hypot(c.x - C.x, c.z - C.z) < 130;
      const list = [];
      let n = 0;
      for (const c of PH.colliders) {
        if (!c.enabled || c.stair || !inArea(c)) continue;
        const ext = c.type === 'cyl' ? c.r : Math.max(c.hw, c.hd);
        // the floor beside it (just outside its widest side): does it stop a walker there?
        const ox = c.x + (ext + 0.5), floor = PH.groundAt(ox, c.z, c.top + 0.5);
        const fl = Number.isFinite(floor) ? Math.min(floor, c.top) : c.top - 1;
        if (!PH.stops(c, fl) && !PH.stops(c, fl - 0.5)) continue;
        n++;
        const pts = c.type === 'cyl' ? [[0, 0], [c.r * 0.6, 0], [-c.r * 0.6, 0], [0, c.r * 0.6], [0, -c.r * 0.6]]
          : [[0, 0], [c.hw * 0.7, c.hd * 0.7], [-c.hw * 0.7, c.hd * 0.7], [c.hw * 0.7, -c.hd * 0.7], [-c.hw * 0.7, -c.hd * 0.7]].map(([lx, lz]) => [lx * c.cos + lz * c.sin, -lx * c.sin + lz * c.cos]);
        let seen = false;
        for (const [dx, dz] of pts) {
          rc.set(new THREE.Vector3(c.x + dx, c.top + 0.3, c.z + dz), new THREE.Vector3(0, -1, 0)); rc.far = 0.7;
          if (rc.intersectObjects(meshes, false).length) { seen = true; break; }
        }
        if (!seen) {
          const y = Math.max(c.bottom, fl) + Math.min(1.0, (c.top - Math.max(c.bottom, fl)) / 2);
          const sides = c.type === 'cyl' ? [[1, 0], [-1, 0], [0, 1], [0, -1]].map(([a, b]) => [a, b, c.r]) : [[1, 0, c.hw], [-1, 0, c.hw], [0, 1, c.hd], [0, -1, c.hd]].map(([a, b, e]) => [a * c.cos + b * c.sin, -a * c.sin + b * c.cos, e]);
          for (const [ux, uz, e] of sides) {
            rc.set(new THREE.Vector3(c.x + ux * (e + 1), y, c.z + uz * (e + 1)), new THREE.Vector3(-ux, 0, -uz)); rc.far = 1.0 + 2 * e + 0.15;
            if (rc.intersectObjects(meshes, false).some((h) => h.distance >= 0.85)) { seen = true; break; }
          }
        }
        if (!seen) list.push({ type: c.type, at: [+(c.x - C.x).toFixed(2), +(c.z - C.z).toFixed(2)], size: c.type === 'cyl' ? [+c.r.toFixed(2)] : [+c.hw.toFixed(2), +c.hd.toFixed(2)], rot: +(c.rot || 0).toFixed(2), top: +c.top.toFixed(2), bottom: +c.bottom.toFixed(2), floor: +fl.toFixed(2), block: !!c.block, seeThrough: !!c.seeThrough, noStand: !!c.noStand, name: c.name || c.id || c.tag || null });
      }
      res[id] = { colliders: n, meshes: meshes.length, ghosts: list };
    }
    return res;
  }, [{ ...BASE, ...F }, key, AREAS]);
  for (const [id, r] of Object.entries(out)) {
    console.log(`${name} ${id}: ${r.err || `${r.colliders} walking blockers, ${r.ghosts.length} with nothing drawn`}`);
    for (const g of r.ghosts || []) console.log(`   GHOST ${id} ${g.type} at ${g.at} size ${g.size} rot ${g.rot} top ${g.top} bottom ${g.bottom} floor ${g.floor}${g.block ? ' block' : ''}${g.seeThrough ? ' seeThrough' : ''}${g.name ? ' ' + g.name : ''}`);
  }
}
await browser.close();
