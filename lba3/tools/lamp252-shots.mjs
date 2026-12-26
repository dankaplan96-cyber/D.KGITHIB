// LAMP-252 (P252; the user, 30.11, a photo of a Citadel street lamp's pool on grass at dusk: "make a lighting
// simulation, not like now"): matched before/after pictures from the play camera and the counts, for the sheet
// (tools/lamp252-sheet.py). One browser, the page loaded twice: before (?lamp252=old, the painted pools) and after (the
// default since APPROVALS-1),
// each spot set the same way in both (a new game, the sky pinned in-page at dusk and at night, Twinsen placed in and out
// of a lamp's pool and facing it, the play camera behind him).
//   SERVE=1 node tools/lamp252-shots.mjs <out dir>             TAGS=before,after (default both)  ONLY=grass,square
//   Q=high (default; Q=high,medium,low: the presets)  PERF=1: frame timings at each spot (High only)
// Per shot: draw calls and triangles of one composer frame, programs in all, textures, geometries, the pool's real
// lights lit, the term's lamps; a tunic sample (Twinsen's pixels' mean colour, in and out of the pool). PERF: 20 frames
// each of the render call alone (CPU submission) and of the render call + a 1-pixel read (submission + the frame drawn).
// Automated runtime only (SwiftShader): pictures show the look; ms are CPU-emulated, relative only, no GPU's time.
import { launch, open, menu } from '../tests/lib/boot.mjs';
import fs from 'node:fs'; import path from 'node:path';
const OUT = process.argv[2]; fs.mkdirSync(OUT, { recursive: true });
const TAGS = (process.env.TAGS || 'before,after').split(','), ONLY = process.env.ONLY?.split(','), QS = (process.env.Q || 'high').split(',');
const W = +process.env.W || 1280, H = +process.env.H || 720;
// a spot: the area, a point near the lamp wanted (the nearest lamp site to it is used), the side Twinsen stands on
// (the direction from the lamp, radians), how far in and out of its pool. grass: a lamp whose foot and pool are on the
// terrain (no paving under it: rays down at four points round it hit the terrain first)
const SPOTS = [
  ['grass', { at: [-44, 60], grass: true, side: 0.9, din: 1.4, dout: 7.5 }],
  ['square', { at: [-37, -0.7], side: -2.2, din: 1.4, dout: 7.5 }],
  // (another region with lamps: Zeelich's street, the lamp nearest where he arrives)
  ['zeelich', { room: 'zeelich', side: 2.4, din: 1.4, dout: 7.5 }],
];
const SKIES = (process.env.SKIES || 'dusk,night').split(',');
const { browser, page, errs } = await launch({ width: W, height: H });
const ev = (f, a) => page.evaluate(f, a);
await page.addInitScript(() => { try { localStorage.setItem('sunshard_settings_v1', JSON.stringify({ quality: 'high', qPicked: true, qv: 4, v: 2, fps: 'auto' })); } catch {} });
const IF = path.join(OUT, 'info.json'), info = fs.existsSync(IF) ? JSON.parse(fs.readFileSync(IF, 'utf8')) : {};
const save = () => fs.writeFileSync(IF, JSON.stringify(info, null, 1));
for (const TAG of TAGS) {
  // (the second load starts as the first: no autosave from it, so New Game asks nothing)
  if (TAG !== TAGS[0]) await ev(() => { try { localStorage.clear(); } catch {} });
  await open(page, '?nocine' + (TAG === 'after' ? '' : '&lamp252=old'));
  await menu(page, 'new');
  const route = [];
  for (const [name, s] of SPOTS) {
    if (ONLY && !ONLY.includes(name)) continue;
    // the area, and its lamp (found the same way in both runs: the lamp sites lightlamps.js built)
    const lamp = await ev((s) => {
      const G = game; P.settle();
      window.__ls.sky.pin('dusk');
      if (s.room) { if (G.room?.id !== s.room) G.enterRoom(s.room, null, true, true); }
      else if (G.room) G.exitRoom({ x: s.at[0], z: s.at[1], a: 0 }, true, true);
      else { G.hero.pos.set(s.at[0], G.physics.groundAt(s.at[0], s.at[1]), s.at[1]); }
      for (let i = 0; i < 6; i++) G.step(1 / 30);
      if (!s.at) s.at = [G.hero.pos.x, G.hero.pos.z];
      const root = G.room ? G.room.group : G.world.root; let pools = null; root.traverse((o) => { if (o.name === 'lampPools') pools = o; });
      if (!pools) return null;
      pools.updateWorldMatrix(true, false);   // (made this frame: its world matrix not yet laid)
      const p = pools.geometry.attributes.position, v = new pools.position.constructor(), out = [];
      for (let i = 0; i < p.count; i += 4) { let x = 0, y = 0, z = 0; for (let k = 0; k < 4; k++) { v.fromBufferAttribute(p, i + k).applyMatrix4(pools.matrixWorld); x += v.x / 4; y += v.y / 4; z += v.z / 4; } out.push({ x, y, z, d: Math.hypot(x - s.at[0], z - s.at[1]) }); }
      out.sort((a, b) => a.d - b.d);
      // (the side he stands on: the spot's, or the next one round where both places are on the lamp's own ground, open;
      //  OUT: the nearest point that way 9–20 m out which is beyond every lamp's reach, 11 m from each site)
      const free = (x, z, y0) => { const y = G.physics.groundAt(x, z, y0 + 1); return Math.abs(y - y0) < 0.6 && !G.physics.blockedAt(x, z, y, 0.5); };
      const pick = (c) => {
        for (const far of [11, 9]) for (let k = 0; k < 8; k++) {
          const a = s.side + k * Math.PI / 4;
          if (!free(c.x + Math.sin(a) * s.din, c.z + Math.cos(a) * s.din, c.y)) continue;
          for (let d = 9; d <= 20; d += 0.5) {
            const x = c.x + Math.sin(a) * d, z = c.z + Math.cos(a) * d;
            if (free(x, z, c.y) && out.every((o) => Math.hypot(o.x - x, o.z - z) > far)) { c.side = a; c.dout = d; c.far = far; return c; }
          }
        }
        c.side = s.side; c.dout = s.dout; c.far = 0; return c;
      };
      if (!s.grass) return pick(out[0]);
      // (on the terrain: no floor brick under four points 2.5 m round the lamp's foot nor under the foot)
      //  and the terrain's splat there mostly grass)
      const T = G.terrain, w = [0, 0, 0, 0, 0];
      const grassAt = (x, z) => { if (!T?.splatFn) return true; w.fill(0); T.splatFn(x, z, T.heightAt(x, z), 0, w); const sum = w.reduce((a, b) => a + b, 0) || 1; return w[0] / sum > 0.6; };
      const onT = (c) => [[0, 0], [2.5, 0], [-2.5, 0], [0, 2.5], [0, -2.5]].every(([a, b]) => !G.physics.groundInfo(c.x + a, c.z + b, c.y + 1).brick && grassAt(c.x + a, c.z + b));
      const g = out.find(onT); if (g) g.grass = true; return pick(g ?? out[0]);
    }, s);
    if (!lamp) { console.log(name, 'no lamp sites'); continue; }
    for (const sky of SKIES) for (const pos of ['in', 'out']) {
      for (const q of QS) {
        const r = await ev(async ({ s, lamp, sky, pos, q }) => {
          const G = game, h = G.hero, Rr = G.renderer.renderer;
          if (G.settings.quality !== q || G.settings.qualityAuto) { G.settings.qualityAuto = false; G.settings.quality = q; G.applySettings(); }
          window.__ls.sky.pin(sky);
          const d = pos === 'in' ? s.din : lamp.dout, x = lamp.x + Math.sin(lamp.side) * d, z = lamp.z + Math.cos(lamp.side) * d;
          h.pos.set(x, G.physics.groundAt(x, z), z);
          h.angle = Math.atan2(lamp.x - x, lamp.z - z) + (pos === 'in' ? 0.5 : 0);   // (facing the lamp: the camera behind him sees it and its pool)
          h.vel?.set?.(0, 0, 0);
          G.bench?.setCamera?.('follow');
          if (G.camRig) { G.camRig.yaw = h.angle + Math.PI; G.camRig.lba && (G.camRig.lba.init = false); G.camRig.snap?.(); }
          for (let i = 0; i < 45; i++) { h.pos.x = x; h.pos.z = z; G.step(1 / 30); }
          G.step(0); G.renderer.render();
          Rr.info.autoReset = false; Rr.info.reset(); G.renderer.render(); const I = Rr.info; Rr.info.autoReset = true;
          let lit = 0; for (const l of G.lightPool.lights) if (l.intensity > 0) lit++;
          const term = window.__lamp252 ? window.__lamp252.n() : null;
          return { room: G.room?.id || 'citadel', q: G.settings.quality, sky: window.__ls.info().sky, calls: I.render.calls, tris: I.render.triangles, programs: I.programs.length, textures: I.memory.textures, geometries: I.memory.geometries, lampsLit: lit, lampSlots: G.lightPool.lights.length, sources: G.lightPool.sources.length, term, char: window.__ls.info().char, hero: [+h.pos.x.toFixed(2), +h.pos.z.toFixed(2)], lamp: [+lamp.x.toFixed(2), +lamp.y.toFixed(2), +lamp.z.toFixed(2)] };
        }, { s, lamp, sky, pos, q });
        const nm = `${name}-${sky}-${pos}-${q}-${TAG}`;
        // Twinsen's pixels: his screen box from the camera, the mean colour of the middle of it (the tunic)
        const box = await ev(() => { const G = game, h = G.hero, c = G.camera, v = h.pos.clone(); v.y += 0.9; v.project(c); return { x: (v.x + 1) / 2, y: (1 - v.y) / 2 }; });
        await page.screenshot({ path: path.join(OUT, nm + '.png'), timeout: 600000 });
        r.tunicAt = [+box.x.toFixed(3), +box.y.toFixed(3)];
        info[nm] = r; console.log(nm, JSON.stringify(r)); save();
        route.push(nm);
      }
    }
    if (process.env.PERF) {
      const pf = await ev(() => {
        const G = game, Rr = G.renderer.renderer, gl = Rr.getContext(), px = new Uint8Array(4);
        if (G.settings.quality !== 'high') { G.settings.quality = 'high'; G.applySettings(); }
        window.__ls.sky.pin('night'); for (let i = 0; i < 10; i++) G.step(1 / 30);
        // the term's own cost, relative, in one page: frames drawn with the term's lamps as this frame set them and with
        // none (the count set to 0 for that render), interleaved (the machine's load drifts alike over both)
        const N = window.__lamp252?.U.lsLampN.value, n = N ? N[0] : 0, on = [], off = [];
        const draw = () => { gl.readPixels(0, 0, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, px); const t = performance.now(); G.renderer.render(); gl.readPixels(0, 0, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, px); return performance.now() - t; };
        for (let i = 0; i < 4; i++) draw();   // (warm-up)
        for (let i = 0; i < 12; i++) { if (N) N[0] = n; on.push(draw()); if (N) { N[0] = 0; off.push(draw()); N[0] = n; } }
        const pc = (v, p) => { if (!v.length) return null; const s = [...v].sort((x, y) => x - y); return +s[Math.min(s.length - 1, Math.floor(p * s.length))].toFixed(1); };
        return { lamps: n, frame: { p50: pc(on, 0.5), p95: pc(on, 0.95) }, termOff: N ? { p50: pc(off, 0.5), p95: pc(off, 0.95) } : null, n: on.length, size: [Rr.domElement.width, Rr.domElement.height] };
      });
      info[`perf-${name}-${TAG}`] = pf; console.log('perf', name, TAG, JSON.stringify(pf)); save();
    }
  }
  info[`route-${TAG}`] = await ev(() => {
    const G = game, R = G.renderer.renderer, I = R.info, gl = R.getContext();
    // the term's text in the programs (none without the switch), and the people's materials: every lit one of Twinsen
    // (hair included) and of the people about carries LS_NO_SUN2, so none runs the term
    let withTerm = 0; for (const p of I.programs) for (const sh of gl.getAttachedShaders(p.program)) if (gl.getShaderParameter(sh, gl.SHADER_TYPE) === gl.FRAGMENT_SHADER && /lsLampN/.test(gl.getShaderSource(sh))) withTerm++;
    const people = [G.hero, ...(G.npcs || [])].filter(Boolean), lit = new Set(), bare = [];
    for (const a of people) for (const k in a) if (a[k]?.isObject3D && !a[k].isLight) a[k].traverse((o) => { for (const m of [o.material].flat()) if (m && (m.isMeshStandardMaterial || m.isMeshLambertMaterial || m.isMeshPhongMaterial)) { lit.add(m); if (!('LS_NO_SUN2' in (m.defines || {}))) bare.push((a.name || a.id || '?') + ':' + (o.name || m.name || m.type)); } });
    // Twinsen's own meshes (hair included): how many were looked at, and each lit material's LS_NO_SUN2
    const heroMats = []; let heroMeshes = 0;
    for (const k in G.hero) if (G.hero[k]?.isObject3D && !G.hero[k].isLight) G.hero[k].traverse((o) => { if (!o.isMesh) return; heroMeshes++; for (const m of [o.material].flat()) if (m) heroMats.push((o.name || '-') + ':' + (m.name || m.type) + (m.isMeshStandardMaterial || m.isMeshLambertMaterial || m.isMeshPhongMaterial ? ('LS_NO_SUN2' in (m.defines || {}) ? ' [no term]' : ' [TERM]') : ' [unlit]')); });
    // the people's lit materials without the define: what they are (skinned or not, shared with the world's props or not)
    const bareMats = new Map();
    for (const a of people) for (const k in a) if (a[k]?.isObject3D && !a[k].isLight) a[k].traverse((o) => { for (const m of [o.material].flat()) if (m && (m.isMeshStandardMaterial || m.isMeshLambertMaterial) && !('LS_NO_SUN2' in (m.defines || {}))) bareMats.set(m.uuid, { who: a.name || a.id, mesh: o.name || o.type, skinned: !!o.isSkinnedMesh, mat: m.name || m.type, vc: !!m.vertexColors }); });
    return { programs: I.programs.length, withTerm, peopleLitMats: lit.size, nBare: bare.length, bareMats: [...bareMats.values()].slice(0, 12), nBareMats: bareMats.size, heroMeshes, heroMats: [...new Set(heroMats)], sources: G.lightPool.sources.length, names: I.programs.map((p) => p.name).sort() };
  });
  // a room round trip and back to Citadel: the lamp markers are made once per area (the light pool's sources unchanged)
  info[`trip-${TAG}`] = await ev(() => {
    const G = game, n0 = G.lightPool.sources.length;
    G.enterRoom('house', null, true, true); for (let i = 0; i < 6; i++) G.step(1 / 30);
    const n1 = G.lightPool.sources.length;
    G.exitRoom(G.doorStep(G.story.exitTo('outdoor')), true, true); for (let i = 0; i < 6; i++) G.step(1 / 30);
    G.enterRoom('house', null, true, true); for (let i = 0; i < 6; i++) G.step(1 / 30);
    G.exitRoom(G.doorStep(G.story.exitTo('outdoor')), true, true); for (let i = 0; i < 6; i++) G.step(1 / 30);
    return { before: n0, inRoom: n1, afterTwoTrips: G.lightPool.sources.length, term: window.__lamp252?.n() ?? null };
  });
  save();
}
console.log('errors', errs.length, JSON.stringify(errs.slice(0, 5)).slice(0, 1500));
await browser.close();
