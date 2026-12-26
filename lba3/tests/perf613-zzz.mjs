// PERF-RESEARCH-613 §15: a sleeper's three letters (src/game/actors.js Zzz613) drawn as one mesh with one shared material
// instead of three sprites with a material each (`?perf613zzz=old`: the sprites as before; `?zzz=old`: none). High, 640×360.
//   A. a resident put to sleep in view, the same frozen frame drawn with the three sprites and with the one mesh, the
//      letters at four ages and the camera at four sides of him: the letters are in the picture (they change it against a
//      frame without them), the two pictures are the same (differing pixels counted against a frame drawn twice), and the
//      draws: the three sprites' three, the mesh's one;
//   B. no program is made on the frame the first new letters show in view (made with the scene's, warmup.js);
//   C. a camera turned away: no draw (the mesh is culled as the sprites were); the sleeper woken or hidden: the mesh is gone
//      from the scene;
//   D. the game's own creation: the switch on makes the mesh, `?perf613zzz=old` makes the three sprites.
// Automated runtime only (SwiftShader): counts and pixels, no times.
//   SERVE=1 node tests/perf613-zzz.mjs
import { launch, open, checker, done } from './lib/boot.mjs';
const { check } = checker({ info: 'always' });
const boot = async (query) => {
  const { browser, context, page } = await launch({ width: 640, height: 360 });
  await context.addInitScript(() => { try { if (!localStorage.getItem('sunshard_settings_v1')) localStorage.setItem('sunshard_settings_v1', JSON.stringify({ quality: 'high', qPicked: true, qualityAuto: false, qv: 5, v: 2, fps: 'auto' })); } catch {} });
  const errs = []; page.on('pageerror', (e) => errs.push(String(e))); page.on('console', (m) => { if (m.type() === 'error') errs.push(m.text()); });
  await open(page, '?nocine' + query);
  await page.evaluate(() => { document.querySelector('[data-act="new"]').click(); game.testFreeze = true; game.step(0.3); game.setState('play'); });
  await page.waitForFunction(() => !game.gfxHold && !game.preparing, null, { timeout: 600000 }).catch(() => {});
  await page.evaluate(async () => { window.__A = await import('/src/game/actors.js'); });
  return { browser, page, errs };
};
// the sleeper: a resident near the street, asleep, the hero 3 m from him on the given side, the Follow camera behind
const SETUP = `
  window.sleeper = (side) => {
    const G = game; if (G.room) G.exitRoom({ x: -42, z: 4, a: Math.PI }, true, true); G.state = 'play';
    G.bench.setCamera('follow'); G.bench.camera();
    for (let i = 0; i < 10; i++) G.frame(1 / 60, false);
    const n = window.NPC || (window.NPC = G.npcs.find((q) => q.present !== false && q.def?.id && q.pos && !q.def.enemy && q.rig?.root));
    n.forceAnim = 'doze'; n.hold = 600; n.yieldT = 0;
    const th = (side * Math.PI) / 2, x = n.pos.x + Math.sin(th) * 3, z = n.pos.z + Math.cos(th) * 3, H = G.hero;
    H.pos.set(x, G.physics.groundAt(x, z), z); H.prevPos?.copy(H.pos); H.angle = th + Math.PI; G.camRig.yaw = H.angle;
    for (let i = 0; i < 70; i++) { n.forceAnim = 'doze'; n.hold = 600; G.frame(1 / 60, i > 60); }
    return { id: n.def.id, x: +n.pos.x.toFixed(1), z: +n.pos.z.toFixed(1) };
  };`;
{
  const { browser, page, errs } = await boot('');
  await page.evaluate(SETUP);
  const first = await page.evaluate(() => {   // (B: before anything else drew the new letters)
    const G = game, RD = G.renderer.renderer, A = window.__A; window.sleeper(0);
    const n = window.NPC; n.zzz?.dispose(); n.zzz = null; A.ZZZ613.on = true; n.zzz = new A.Zzz613(G.scene); n.zzz.t = 1.1; n.zzz.update(0, n);
    for (let i = 0; i < 2; i++) G.renderer.render();
    const p0 = RD.info.programs.length; G.renderer.render(); G.renderer.render();
    return { made: RD.info.programs.length - p0 };
  });
  check('B. the first new letters in view make no program', first.made === 0, String(first.made));
  for (const side of [0, 1, 2, 3]) {
    const r = await page.evaluate(({ side }) => {
      const G = game, RD = G.renderer.renderer, gl = RD.getContext(), A = window.__A;
      const who = window.sleeper(side), n = window.NPC;
      let main = 0, mine = 0; const f = RD.renderBufferDirect;
      RD.renderBufferDirect = function (c, scene, geo, mat, obj) { if (scene !== null && !c.isOrthographicCamera) { main++; if (obj?.name === 'zzz613' || obj?.isSprite && obj.renderOrder === 5) mine++; } return f.apply(this, arguments); };
      const pix = () => { const w = gl.drawingBufferWidth, h = gl.drawingBufferHeight, a = new Uint8Array(w * h * 4); G.renderer.render(); gl.bindFramebuffer(gl.FRAMEBUFFER, null); gl.readPixels(0, 0, w, h, gl.RGBA, gl.UNSIGNED_BYTE, a); return a; };
      const diff = (a, b) => { let c = 0, big = 0, mx = 0; for (let k = 0; k < a.length; k += 4) { const d = Math.max(Math.abs(a[k] - b[k]), Math.abs(a[k + 1] - b[k + 1]), Math.abs(a[k + 2] - b[k + 2]), Math.abs(a[k + 3] - b[k + 3])); if (d) c++; if (d > 16) big++; if (d > mx) mx = d; } return { n: c, big, mx }; };
      const put = (on, t) => { n.zzz?.dispose(); n.zzz = null; A.ZZZ613.on = on; if (t != null) { n.zzz = new (on ? A.Zzz613 : A.Zzz)(G.scene); n.zzz.t = t; n.zzz.update(0, n); } };
      const shot = (on, t) => { put(on, t); for (let i = 0; i < 3; i++) G.renderer.render(); main = 0; mine = 0; const a = pix(); return { a, main, mine }; };
      const out = [];
      const bare = shot(true, null);   // (no letters at all)
      for (const t of [0.4, 1.1, 1.9, 2.5]) {
        const O = shot(false, t), N = shot(true, t), O2 = shot(false, t), N2 = shot(true, t);
        out.push({ t, drawsOld: O.main, drawsNew: N.main, mineOld: O.mine, mineNew: N.mine, d: diff(O.a, N.a), noise: Math.max(diff(O.a, O2.a).n, diff(N.a, N2.a).n), vis: diff(bare.a, O.a), visNew: diff(bare.a, N.a), of: O.a.length / 4 });
      }
      RD.renderBufferDirect = f; put(true, null);
      return { who, out };
    }, { side });
    for (const o of r.out) {
      console.log(`INFO side ${side} t ${o.t}: letters in the picture ${o.vis.n} px (new ${o.visNew.n}) · differing old/new ${o.d.n} px (most by ${o.d.mx} level) · a frame twice ${o.noise} · draws ${o.drawsOld} → ${o.drawsNew} (the letters': ${o.mineOld} → ${o.mineNew}) · automated runtime only (SwiftShader)`);
      check(`A. side ${side}, t ${o.t}: the letters are in the picture`, o.vis.n > 40 && o.visNew.n > 40, `${o.vis.n} / ${o.visNew.n} px`);
      check(`A. side ${side}, t ${o.t}: the picture is the same (no pixel off by more than one level, a few where a rounding falls the other way)`, o.d.mx <= 1 && o.d.n <= o.noise + o.of * 0.0003, `${o.d.n} px differ (most by ${o.d.mx} level), noise ${o.noise}`);
      check(`A. side ${side}, t ${o.t}: two draws fewer`, o.drawsOld - o.drawsNew === 2 && o.mineOld === 3 && o.mineNew === 1, `${o.drawsOld} → ${o.drawsNew}; letters ${o.mineOld} → ${o.mineNew}`);
    }
  }
  // C: the camera round him: the mesh is drawn whenever a sprite would be, and not drawn when the camera looks elsewhere;
  //    woken, hidden (this sleeper's own letters: others sleep in the town too)
  const c = await page.evaluate(() => {
    const G = game, RD = G.renderer.renderer, A = window.__A, n = window.NPC; window.sleeper(0);
    let seen = 0; const f = RD.renderBufferDirect; RD.renderBufferDirect = function (cam, scene, geo, mat, obj) { if (n.zzz && (obj === n.zzz.mesh || n.zzz.s?.includes(obj))) seen++; return f.apply(this, arguments); };
    // (the letters of a sleeper put 12 m from the hero at eight bearings, the camera where it stands: in front, beside, behind)
    const H = G.hero, rows = [];
    for (let k = 0; k < 8; k++) {
      const row = { k }, th = (k * Math.PI) / 4, fake = { rig: {}, pos: { x: H.pos.x + Math.sin(th) * 12, y: H.pos.y, z: H.pos.z + Math.cos(th) * 12 } };
      for (const on of [true, false]) {
        n.zzz?.dispose(); n.zzz = null; A.ZZZ613.on = on; n.zzz = new (on ? A.Zzz613 : A.Zzz)(G.scene); n.zzz.t = 1.1; n.zzz.update(0, fake);
        seen = 0; G.renderer.render(); row[on ? 'now' : 'old'] = seen;
      }
      rows.push(row);
    }
    RD.renderBufferDirect = f; A.ZZZ613.on = true;
    const has = () => (n.zzz?.mesh && G.scene.children.includes(n.zzz.mesh) ? 1 : 0);
    n.zzz?.dispose(); n.zzz = null;
    for (let i = 0; i < 3; i++) { n.forceAnim = 'doze'; G.frame(1 / 60, false); }
    const made = has(), kind = n.zzz instanceof A.Zzz613; n.forceAnim = null; for (let i = 0; i < 3; i++) G.frame(1 / 60, false); const woken = n.zzz ? 1 : 0;
    for (let i = 0; i < 3; i++) { n.forceAnim = 'doze'; G.frame(1 / 60, false); } const again = has(); n.rig.root.visible = false; G.frame(1 / 60, false); const hidden = n.zzz ? 1 : 0; n.rig.root.visible = true; n.forceAnim = null;
    return { rows, made, kind, woken, again, hidden };
  });
  console.log('INFO the camera round the sleeper, draws of his letters (mesh / sprites): ' + c.rows.map((r) => `${r.now}/${r.old}`).join('  '));
  check('C. the mesh is drawn wherever a sprite would be, and not drawn when the camera looks elsewhere', c.rows.every((r) => r.old === 0 || r.now === 1) && c.rows.every((r) => r.now <= 1 && (r.old === 0 || r.old === 3)) && c.rows.some((r) => r.old === 0 && r.now === 0) && c.rows.some((r) => r.old === 3 && r.now === 1), JSON.stringify(c.rows));
  check('C. woken or hidden: the mesh leaves the scene (and comes back asleep)', c.made === 1 && c.kind && c.woken === 0 && c.again === 1 && c.hidden === 0, JSON.stringify(c));
  const d = await page.evaluate(() => { const G = game, A = window.__A; window.sleeper(0); const z = window.NPC.zzz; return { on: A.ZZZ613.on, mesh: z instanceof A.Zzz613, inScene: !!z?.mesh && G.scene.children.includes(z.mesh), sprites: z?.s?.length || 0 }; });
  check('D. by default the game makes the one mesh', d.on === true && d.mesh && d.inScene && d.sprites === 0, JSON.stringify(d));
  check('no page error', errs.length === 0, errs.slice(0, 2).join(' | '));
  await browser.close();
}
{
  const { browser, page } = await boot('&perf613zzz=old');
  await page.evaluate(SETUP);
  const d = await page.evaluate(() => { const G = game, A = window.__A; window.sleeper(0); const z = window.NPC.zzz; return { on: A.ZZZ613.on, mesh: z instanceof A.Zzz613, sprites: z?.s?.length || 0, inScene: z?.s ? z.s.every((m) => m.parent === G.scene) : false }; });
  check('D. ?perf613zzz=old: the three sprites, no mesh', d.on === false && !d.mesh && d.sprites === 3 && d.inScene, JSON.stringify(d));
  await browser.close();
}
process.exit(done() ? 1 : 0);
