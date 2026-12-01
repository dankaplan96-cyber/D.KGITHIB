// LAMPS-272 (the user, in Zeelich: "the street lighting turns on only when I come near; street lights must ALL work as
// soon as it gets dark"): matched before/after pictures of a long street from the play camera, at dusk and at night,
// in Zeelich and in Citadel, and the counts, for the sheet (tools/lamps272-sheet.py). One browser, the page loaded once
// per tag: before (?lamps272=old: LAMP-252's near lamps only) and after (the default: the far pools too).
//   SERVE=1 node tools/lamps272-shots.mjs <out dir>     TAGS=before,after  Q=medium,high  SKIES=dusk,night  PERF=1
// The street: of the area's lamp sites, the start lamp and the direction with the most lamps ahead in a narrow cone
// (10–90 m out); Twinsen 5 m before the start lamp, facing down the street, the play camera behind him; the same spot in
// both tags. Per shot: draw calls, triangles, programs, textures, geometries of one composer frame; the term's lamps, the
// lamps with a far share. PERF: the frame (render + a 1-pixel read) with the far pools drawn and hidden, interleaved.
// Automated runtime only (SwiftShader): pictures show the look; ms are CPU-emulated, relative only, no GPU's time.
import { launch, open, menu } from '../tests/lib/boot.mjs';
import fs from 'node:fs'; import path from 'node:path';
const OUT = process.argv[2]; fs.mkdirSync(OUT, { recursive: true });
const TAGS = (process.env.TAGS || 'before,after').split(','), QS = (process.env.Q || 'medium,high').split(','), SKIES = (process.env.SKIES || 'dusk,night').split(',');
const W = +process.env.W || 1280, H = +process.env.H || 720;
const PLACES = (process.env.PLACES || 'zeelich,citadel').split(',');
const { browser, page, errs } = await launch({ width: W, height: H });
const ev = (f, a) => page.evaluate(f, a);
await page.addInitScript(() => { try { localStorage.setItem('sunshard_settings_v1', JSON.stringify({ quality: 'medium', qPicked: true, qv: 4, v: 2, fps: 'auto' })); } catch {} });
const IF = path.join(OUT, 'info.json'), info = fs.existsSync(IF) ? JSON.parse(fs.readFileSync(IF, 'utf8')) : {};
const save = () => fs.writeFileSync(IF, JSON.stringify(info, null, 1));
const spots = info.spots || {};
for (const TAG of TAGS) {
  if (TAG !== TAGS[0]) await ev(() => { try { localStorage.clear(); } catch {} });
  await open(page, '?nocine' + (TAG === 'after' ? '' : '&lamps272=old'));
  await menu(page, 'new');
  for (const place of PLACES) {
    const spot = await ev(({ place, known }) => {
      const G = game; P.settle();
      window.__ls.sky.pin('dusk');
      if (place === 'zeelich') { if (G.room?.id !== 'zeelich') G.enterRoom('zeelich', null, true, true); }
      else if (G.room) G.exitRoom({ x: -42, z: -4, a: 0 }, true, true);
      for (let i = 0; i < 8; i++) G.step(1 / 30);
      if (known) return known;
      const root = G.room ? G.room.group : G.world.root;
      const S = [];
      for (const L of G.lightPool.sources) {
        let p = L, inR = false; for (; p; p = p.parent) if (p === root) { inR = true; break; }
        if (!inR || !(L.userData.lamp252 || L.userData.lc)) continue;
        const w = L.userData.wp ?? L.getWorldPosition(L.position.clone()); S.push({ x: w.x, y: w.y, z: w.z });
      }
      const free = (x, z) => { const y = G.physics.groundAt(x, z); return Number.isFinite(y) && y > 0.05 && !G.physics.blockedAt(x, z, y, 0.5); };   // (on dry ground: over 5 cm, not the sea)
      let best = null;
      for (const a of S) for (const b of S) {
        const dx = b.x - a.x, dz = b.z - a.z, d = Math.hypot(dx, dz); if (d < 10 || d > 45) continue;
        const ux = dx / d, uz = dz / d, hx = a.x - ux * 5, hz = a.z - uz * 5;
        if (!free(hx, hz)) continue;
        // (the street open ahead: walkable every 1.5 m for 30 m, no step over 1 m — not a gate, a wall or a drop)
        let open = true, y0 = G.physics.groundAt(hx, hz);
        for (let t = 1.5; t <= 30 && open; t += 1.5) { const x = hx + ux * t, z = hz + uz * t, y = G.physics.groundAt(x, z, y0 + 1.2); if (!Number.isFinite(y) || y < 0.05 || Math.abs(y - y0) > 1 || G.physics.blockedAt(x, z, y, 0.4)) open = false; else y0 = y; }
        if (!open) continue;
        let n = 0, far = 0;
        for (const c of S) { const ax = (c.x - hx) * ux + (c.z - hz) * uz, lat = Math.abs(-(c.x - hx) * uz + (c.z - hz) * ux); if (ax > 10 && ax < 90 && lat < 3 + 0.22 * ax) { n++; if (ax > 35) far++; } }
        const sc = n + far * 0.5;
        if (!best || sc > best.sc) best = { sc, n, far, x: hx, z: hz, a: Math.atan2(ux, uz) };
      }
      return best && { ...best, sites: S.length };
    }, { place, known: spots[place] || null });
    if (!spot) { console.log(place, 'no street found'); continue; }
    spots[place] = spot; info.spots = spots; save();
    for (const sky of SKIES) for (const q of QS) {
      const r = await ev(async ({ spot, sky, q }) => {
        const G = game, h = G.hero, Rr = G.renderer.renderer;
        if (G.settings.quality !== q || G.settings.qualityAuto) { G.settings.qualityAuto = false; G.settings.quality = q; G.applySettings(); }
        window.__ls.sky.pin(sky);
        h.pos.set(spot.x, G.physics.groundAt(spot.x, spot.z), spot.z); h.angle = spot.a; h.vel?.set?.(0, 0, 0);
        G.bench?.setCamera?.('follow');
        if (G.camRig) { G.camRig.yaw = h.angle + Math.PI; G.camRig.lba && (G.camRig.lba.init = false); G.camRig.snap?.(); }
        for (let i = 0; i < 60; i++) { h.pos.x = spot.x; h.pos.z = spot.z; h.angle = spot.a; G.step(1 / 30); }
        G.step(0); G.renderer.render();
        Rr.info.autoReset = false; Rr.info.reset(); G.renderer.render(); const I = Rr.info; Rr.info.autoReset = true;
        const sh = window.__lamps272?.shares(G);
        return { room: G.room?.id || 'citadel', q: G.settings.quality, sky: window.__ls.info().sky, calls: I.render.calls, tris: I.render.triangles, programs: I.programs.length, textures: I.memory.textures, geometries: I.memory.geometries, term: window.__lamp252 ? window.__lamp252.n() : null, far: sh ? sh.sites.filter((s) => s[0] > 0.01).length : 0, farShown: !!sh?.shown, sites: sh ? sh.sites.length : null, lampSlots: G.lightPool.lights.length };
      }, { spot, sky, q });
      const nm = `${place}-${sky}-${q}-${TAG}`;
      await page.screenshot({ path: path.join(OUT, nm + '.png'), timeout: 600000 });
      info[nm] = r; console.log(nm, JSON.stringify(r)); save();
      if (process.env.WIDE) {
        // (WIDE=1: also a review camera down the street — 9 m behind him, 6 m up, looking 35 m ahead — the game's loop held
        //  for the picture so the play camera does not take it back; the frame's lamps as the play camera left them: a lamp
        //  the term did not take is drawn by its far pool)
        await ev((spot) => {
          const G = game, h = G.hero, c = G.camera, dx = Math.sin(spot.a), dz = Math.cos(spot.a);
          G.benchIdle = () => {};
          c.position.set(h.pos.x - dx * 9, h.pos.y + 6, h.pos.z - dz * 9); c.lookAt(h.pos.x + dx * 35, h.pos.y, h.pos.z + dz * 35); c.updateMatrixWorld(true);
          G.renderer.render();
        }, spot);
        await page.screenshot({ path: path.join(OUT, nm + '-wide.png'), timeout: 600000 });
        await ev(() => { game.benchIdle = null; });
      }
    }
    if (process.env.PERF && TAG === 'after') for (const q of QS) {
      const pf = await ev((q) => {
        const G = game, Rr = G.renderer.renderer, gl = Rr.getContext(), px = new Uint8Array(4);
        if (G.settings.quality !== q) { G.settings.quality = q; G.applySettings(); }
        window.__ls.sky.pin('night'); for (let i = 0; i < 10; i++) G.step(1 / 30);
        const root = G.room ? G.room.group : G.world.root, M = root.getObjectByName('lampFar272');
        if (!M) return null;
        const vis = M.visible, on = [], off = [];
        const draw = () => { gl.readPixels(0, 0, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, px); const t = performance.now(); G.renderer.render(); gl.readPixels(0, 0, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, px); return performance.now() - t; };
        const sub = () => { const t = performance.now(); G.renderer.render(); return performance.now() - t; };
        for (let i = 0; i < 4; i++) draw();
        const subOn = [], subOff = [];
        for (let i = 0; i < 12; i++) { M.visible = vis; on.push(draw()); subOn.push(sub()); M.visible = false; off.push(draw()); subOff.push(sub()); }
        M.visible = vis; draw();
        const pc = (v, p) => { const s = [...v].sort((x, y) => x - y); return +s[Math.min(s.length - 1, Math.floor(p * s.length))].toFixed(1); };
        return { q, farShown: vis, verts: M.geometry.attributes.position.count, tris: M.geometry.index.count / 3, frame: { p50: pc(on, 0.5), p95: pc(on, 0.95) }, frameFarHidden: { p50: pc(off, 0.5), p95: pc(off, 0.95) }, submit: { p50: pc(subOn, 0.5), p95: pc(subOn, 0.95) }, submitFarHidden: { p50: pc(subOff, 0.5), p95: pc(subOff, 0.95) }, n: on.length, size: [Rr.domElement.width, Rr.domElement.height] };
      }, q);
      info[`perf-${place}-${q}`] = pf; console.log('perf', place, q, JSON.stringify(pf)); save();
    }
  }
}
console.log('errors', errs.length, JSON.stringify(errs.slice(0, 5)).slice(0, 1500));
await browser.close();
