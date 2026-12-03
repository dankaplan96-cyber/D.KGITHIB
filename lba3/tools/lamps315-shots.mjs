// LAMPS-315: matched old/new pictures of street lamps at morning, noon, dusk and night, from the play camera, for the
// sheet (tools/lamps315-sheet.py). One browser, the page loaded twice — old (`?lamps315=old`) and new (the default) —
// each spot set the same way in both: a new game, the sky pinned in-page, Twinsen a few metres from the lamp and facing
// it, the play camera behind him. Per shot: the lamp's globe on screen (for the sheet's close-up), the pool's real lights
// lit, the term's lamps, the draw calls and triangles of one frame.
//   SERVE=1 node tools/lamps315-shots.mjs <out dir>     TAGS=old,new  ONLY=square,zeelich  SKIES=morning,noon,dusk,night  Q=high
// Automated runtime only (SwiftShader): the pictures show the look; no GPU timing.
import { launch, open, menu } from '../tests/lib/boot.mjs';
import fs from 'node:fs'; import path from 'node:path';
const OUT = process.argv[2]; fs.mkdirSync(OUT, { recursive: true });
const TAGS = (process.env.TAGS || 'old,new').split(','), ONLY = process.env.ONLY?.split(',');
const SKIES = (process.env.SKIES || 'morning,noon,dusk,night').split(','), Q = process.env.Q || 'high';
const W = +process.env.W || 960, H = +process.env.H || 540;
// a spot: the area, a point near the lamp wanted (the nearest lamp site to it), the side Twinsen stands on (radians from
// the lamp) and how far; the square's is the photo's: its two lamps with the builder's light, the barrels behind
const SPOTS = [
  ['square', { at: [-37, -0.7], side: -2.4, d: 5.5, crop: [-37, 5.45, -8.4] }],   // (crop: the nearer lamp's globe, the close-up's)
  ['zeelich', { room: 'zeelich', side: 2.4, d: 4.5 }],
  ['quay', { at: [-70.5, -9.6], side: 0.6, d: 5 }],
  // (Principal Island: twelve lamps whose builder's lights the pool lit at noon)
  ['p68', { room: 'p68', side: 2.4, d: 4.5 }],
];
const { browser, page } = await launch({ width: W, height: H });
const ev = (f, a) => page.evaluate(f, a);
await page.addInitScript((q) => { try { localStorage.setItem('sunshard_settings_v1', JSON.stringify({ quality: q, qPicked: true, qv: 4, v: 2, fps: 'auto' })); } catch {} }, Q);
const IF = path.join(OUT, 'info.json'), info = fs.existsSync(IF) ? JSON.parse(fs.readFileSync(IF, 'utf8')) : {};
const save = () => fs.writeFileSync(IF, JSON.stringify(info, null, 1));
for (const TAG of TAGS) {
  if (TAG !== TAGS[0]) await ev(() => { try { localStorage.clear(); } catch {} });
  await open(page, '?nocine' + (TAG === 'old' ? '&lamps315=old' : ''));
  await menu(page, 'new');
  for (const [name, s] of SPOTS) {
    if (ONLY && !ONLY.includes(name)) continue;
    const lamp = await ev((s) => {
      const G = game; P.settle();
      window.__ls.sky.pin('night');
      if (s.room) { if (G.room?.id !== s.room) G.enterRoom(s.room, null, true, true); }
      else if (G.room) G.exitRoom({ x: s.at[0], z: s.at[1] + 3, a: 0 }, true, true);
      else G.hero.pos.set(s.at[0], G.physics.groundAt(s.at[0], s.at[1] + 3), s.at[1] + 3);
      for (let i = 0; i < 6; i++) G.step(1 / 30);
      if (!s.at) s.at = [G.hero.pos.x, G.hero.pos.z];
      // (the lamp sites lightlamps.js found: their halos' points, the bulbs)
      const root = G.room ? G.room.group : G.world.root; let halos = null; root.traverse((o) => { if (o.name === 'lampHalos') halos = o; });
      if (!halos) return null;
      halos.updateWorldMatrix(true, false);
      const p = halos.geometry.attributes.position, v = new halos.position.constructor(), out = [];
      for (let i = 0; i < p.count; i++) { v.fromBufferAttribute(p, i).applyMatrix4(halos.matrixWorld); out.push({ x: v.x, y: v.y, z: v.z, d: Math.hypot(v.x - s.at[0], v.z - s.at[1]) }); }
      out.sort((a, b) => a.d - b.d);
      // (his place: the spot's side, or the next one round where the ground is open at his distance)
      const c = out[0], free = (x, z) => { const y = G.physics.groundAt(x, z, c.y); return Math.abs(y - (c.y - 3)) < 1.5 && !G.physics.blockedAt(x, z, y, 0.5); };
      c.side = s.side; for (let k = 0; k < 8; k++) { const a = s.side + k * Math.PI / 4; if (free(c.x + Math.sin(a) * s.d, c.z + Math.cos(a) * s.d)) { c.side = a; break; } }
      return c;
    }, s);
    if (!lamp) { console.log(name, 'no lamp sites'); continue; }
    for (const sky of SKIES) {
      const r = await ev(({ s, lamp, sky }) => {
        const G = game, h = G.hero, Rr = G.renderer.renderer;
        window.__ls.sky.pin(sky);
        const x = lamp.x + Math.sin(lamp.side) * s.d, z = lamp.z + Math.cos(lamp.side) * s.d;
        h.pos.set(x, G.physics.groundAt(x, z), z);
        h.angle = Math.atan2(lamp.x - x, lamp.z - z) + 0.35;
        h.vel?.set?.(0, 0, 0);
        if (G.camRig) { G.camRig.yaw = h.angle + Math.PI; G.camRig.lba && (G.camRig.lba.init = false); G.camRig.snap?.(); }
        for (let i = 0; i < 60; i++) { h.pos.x = x; h.pos.z = z; G.step(1 / 30); }
        G.step(0); G.renderer.render();
        Rr.info.autoReset = false; Rr.info.reset(); G.renderer.render(); const I = Rr.info; Rr.info.autoReset = true;
        const lit = G.lightPool.lights.filter((l) => l.intensity > 0.05).map((l) => +l.intensity.toFixed(1));
        const v = new h.pos.constructor(...(s.crop ?? [lamp.x, lamp.y, lamp.z])).project(G.camera);
        return { room: G.room?.id || 'citadel', sky: window.__ls.info().sky, calls: I.render.calls, tris: I.render.triangles, lit, term: window.__lamp252 ? window.__lamp252.n() : null, globe: [+((v.x + 1) / 2).toFixed(4), +((1 - v.y) / 2).toFixed(4)], lamp: [+lamp.x.toFixed(2), +lamp.y.toFixed(2), +lamp.z.toFixed(2)] };
      }, { s, lamp, sky });
      const nm = `${name}-${sky}-${TAG}`;
      await page.screenshot({ path: path.join(OUT, nm + '.png'), timeout: 600000 });
      info[nm] = r; console.log(nm, JSON.stringify(r)); save();
    }
  }
}
await browser.close();
