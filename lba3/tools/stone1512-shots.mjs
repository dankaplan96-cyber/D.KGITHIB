// STONE-1512: pictures at fixed views, old (?stone1512=old) and new, noon, the follow camera, 1280×720, one boot per
// mode (one browser at a time). VIEWS: a JSON file of [{ name, room?, x, z, a, dx?, dz? }] (room: an outdoor region's
// id, its spawn (or its point R[at]) + dx, dz when x, z are not given; none: Citadel). MODES: comma list of query strings ('' new,
// 'stone1512=old' old). OUT: folder for <mode>-<name>.png. Q: balanced|low. PICK=1: also the mesh under a 5×5 grid of
// screen points (name, material colour, map) for finding what draws a surface.
// SERVE=1 node tools/stone1512-shots.mjs views.json
import { launch, open, menu, report } from '../tests/lib/boot.mjs';
import fs from 'node:fs';
const VIEWS = JSON.parse(fs.readFileSync(process.argv[2], 'utf8'));
const MODES = (process.env.MODES ?? ',stone1512=old').split(',');
const OUT = process.env.OUT || 'captures/stone-1512/raw';
const Q = process.env.Q || 'balanced';
const CAMD = process.env.CAMD || '', [VW, VH] = (process.env.SIZE || '1280x720').split('x').map(Number);   // (CAMD: near|medium|far, the Follow distance; SIZE: the window)
fs.mkdirSync(OUT, { recursive: true });
for (const mode of MODES) {
  const tag = mode ? mode.replace(/[^a-z0-9]+/gi, '-') : 'new';
  const { browser, context, page } = await launch({ width: VW, height: VH });
  page.setDefaultTimeout(1800000);
  page.on('pageerror', (e) => { console.log('PAGEERR', e.message, (e.stack || '').split('\n')[1]); process.exit(2); });
  await context.addInitScript((q) => { try { localStorage.setItem('sunshard_settings_v1', JSON.stringify({ quality: q[0], qPicked: true, qualityAuto: false, camera: 'follow', ...(q[1] ? { camDist: q[1], camDistV2: 1, camDistV3: 1 } : {}) })); } catch {} }, [Q, CAMD]);
  const ev = (f, a) => page.evaluate(f, a);
  await open(page, '?nocine' + (mode ? '&' + mode : ''));
  await menu(page, 'new');
  await ev(() => { const G = game; for (let i = 0; i < 80 && G.state !== 'play'; i++) { G.input.taps.add('KeyE'); G.step(0.05); } Object.assign(G.flags, { prologueDone: true, intro: true }); P.settle(); });
  for (const v of VIEWS) {
    const info = await ev(async (v) => {
      const G = game, h = G.hero;
      if (v.room) {
        G.regions?.ensure?.(v.room, 'shots');
        const R = G.rooms[v.room]; if (!R) return { err: 'no room ' + v.room };
        const B0 = (v.at && R[v.at]) || R.spawn, sp = { x: v.x ?? B0.x + (v.dx || 0), z: v.z ?? B0.z + (v.dz || 0), a: v.a };
        G.enterRoom(v.room, sp, true, true); h.angle = v.a;
      } else { if (G.room) G.exitRoom({ x: v.x, z: v.z, a: v.a }, true, true); else G.exitRoom({ x: v.x, z: v.z, a: v.a }, true, true); h.angle = v.a; }
      G.state = 'play';
      window.__ls?.sky?.pin?.('noon');
      for (const e of G.enemies || []) if (e.present) e.present = false;
      G.camRig.override = null; G.camRig.lba && (G.camRig.lba.init = false); G.camRig.ch && (G.camRig.ch.init = false); G.camRig.snap?.();
      for (let i = 0; i < 8; i++) G.step(0.25);
      h.angle = v.a; G.camRig.lba && (G.camRig.lba.init = false); G.camRig.snap?.();
      for (let i = 0; i < 6; i++) G.frame(1 / 30, true);
      const R = G.renderer.renderer; let calls = 0, tris = 0; const ar = R.info.autoReset; R.info.autoReset = false;
      for (let i = 0; i < 4; i++) { R.info.reset(); G.frame(1 / 30, true); calls = Math.max(calls, R.info.render.calls); tris = Math.max(tris, R.info.render.triangles); }
      R.info.autoReset = ar;
      const out = { room: G.room?.id || 'citadel', pos: [+h.pos.x.toFixed(1), +h.pos.y.toFixed(2), +h.pos.z.toFixed(1)], calls, tris, programs: R.info.programs.length, tex: R.info.memory.textures, geo: R.info.memory.geometries, heapMB: Math.round((performance.memory?.usedJSHeapSize || 0) / 1048576) };
      { const c = G.camera.position, T = G.world.terrain, CG = G.world.camGround; out.cam = [c.x, c.y, c.z].map((q) => +q.toFixed(2)); out.camOverGround = +(c.y - T.heightAt(c.x, c.z)).toFixed(2); if (CG) out.camOverRock = +(c.y - CG.heightAt(c.x, c.z)).toFixed(2); }
      const rl = v.room && G.rooms[v.room]?.relief1512; if (rl) out.relief = { lips: rl.lips, tufts: rl.tufts, pebbles: rl.pebbles, tris: rl.tris, kG: rl.kG, kD: rl.kD };
      if (v.pick) {
        const THREE = await import('three'), rc = new THREE.Raycaster(), cam = G.camera || G.renderer.camera, picks = [];
        const root = G.room ? G.room.group : G.scene;
        for (const [px, py] of v.pick) {
          rc.setFromCamera(new THREE.Vector2(px * 2 - 1, 1 - py * 2), cam);
          const hit = rc.intersectObject(root, true).find((i) => i.object.visible && i.object.material && !i.object.material.transparent);
          if (!hit) { picks.push([px, py, null]); continue; }
          const o = hit.object, m = Array.isArray(o.material) ? o.material[0] : o.material; const chain = []; let p = o; while (p && chain.length < 5) { chain.push(p.name || p.type); p = p.parent; }
          picks.push([px, py, chain.join('<'), m.type, m.color?.getHexString?.(), m.map?.name || (m.map ? 'map' : ''), m.name || '', o.geometry?.userData?.kit613 || '', o.userData?.src || '', [hit.point.x, hit.point.y, hit.point.z].map((q) => +q.toFixed(1))]);
        }
        out.picks = picks;
      }
      return out;
    }, v);
    // (the objective chip fades in and out on its own clock: hidden in every shot, old and new alike, so a sheet compares the world only)
    if (process.env.CHIP !== '1') await page.evaluate(() => { for (const el of document.querySelectorAll('body *')) { if (el.children.length || !/^Check the well$/.test(el.textContent.trim())) continue; let c = el; while (c.parentElement && c.parentElement !== document.body && c.parentElement.getBoundingClientRect().width < 360) c = c.parentElement; c.style.visibility = 'hidden'; } });
    await page.screenshot({ path: `${OUT}/${tag}-${v.name}.png` });
    console.log('SHOT', tag, v.name, JSON.stringify(info));
  }
  await browser.close();
}
console.log('FAILS', JSON.stringify(report.fails.slice(0, 20)));
