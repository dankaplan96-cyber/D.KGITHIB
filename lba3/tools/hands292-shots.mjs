// HANDS-292 (the user in chapter 1, 2.12: "Mira's hands are really small"): matched before/after pictures in the real game
// (its renderer, light and the people's ramp), for tools/hands292-sheet.py.
//   SERVE=1 TAG=before QUERY=hands292=old node tools/hands292-shots.mjs <out dir>
//   SERVE=1 TAG=after SPOT=<the before run's spot k> node tools/hands292-shots.mjs <out dir>   (the same spot by her)
// A new game in chapter 1, Citadel's square by the well where Mira stands:
//   play-<TAG>   Twinsen walked up to Mira, the Follow camera as the game sets it behind him (the play camera)
//   talk-<TAG>   E pressed: her dialogue, the game's own two-shot (the dialogue box hidden, nothing else set)
//   then a row of looks built by the game's own characters.js (CAST) 4 m ahead of him, idle frozen (POSE=idle|walk|talkN):
//   row-<TAG>    the row from the play camera's height
//   c-<look>-<TAG> / c3-<look>-<TAG>   each close, front and three-quarters, the whole figure, the rest hidden
//   h-<look>-<TAG>   its right hand close, from the front and its side (a fixed camera: the only thing set a player cannot do)
// Per shot: draw calls, triangles, programs (info-<TAG>.json). Automated runtime only (SwiftShader).
import { launch, open, menu } from '../tests/lib/boot.mjs';
import fs from 'node:fs'; import path from 'node:path';
const OUT = process.argv[2]; fs.mkdirSync(OUT, { recursive: true });
const TAG = process.env.TAG || 'after', POSE = process.env.POSE || 'idle';
const want = !/hands292=old/.test(process.env.QUERY || '');
const CAST = (process.env.CAST || 'twinsen,zoe,mira,odile,pippa,lharWoman').split(',');
const { browser, page, errs } = await launch({ width: 1280, height: 720 });
const ev = (f, a) => page.evaluate(f, a);
await page.addInitScript(() => { try { localStorage.setItem('sunshard_settings_v1', JSON.stringify({ quality: 'high', qPicked: true, qv: 4, v: 2, fps: 'auto' })); } catch {} });
await open(page, '?nocine&seed=' + (process.env.SEED || 7));   // (the crowd's wandering the same in both runs, as far as the frame clock allows)
const on = await ev(() => !!window.__h292?.on);
if (on !== want) { console.error(`the switch is ${on ? 'on' : 'off'}, expected ${want ? 'on' : 'off'}`); process.exit(2); }
await menu(page, 'new');
const hideUI = () => ev(() => { const cv = game.renderer.renderer.domElement; for (const el of document.body.querySelectorAll('*')) if (el !== cv && !el.contains(cv)) el.style.visibility = 'hidden'; });
const stat = () => ev(() => { const G = game, Rr = G.renderer.renderer; G.renderer.render(); Rr.info.autoReset = false; Rr.info.reset(); G.renderer.render(); const i = Rr.info; Rr.info.autoReset = true; return { calls: i.render.calls, tris: i.render.triangles, programs: i.programs.length }; });
const res = {};
const shot = async (name) => { res[name] = await stat(); console.log(name, JSON.stringify(res[name])); await page.screenshot({ path: path.join(OUT, `${name}-${TAG}.png`), timeout: 600000 }); };

// ---- Mira by the well, from the play camera, then her talk
const at = await ev(() => {
  const G = game;
  G.exitRoom({ x: -42, z: 4, a: Math.PI }, true, true);
  for (let i = 0; i < 30; i++) G.step(1 / 30);
  const m = P.npc('mira');
  if (!m) return null;
  G.settings.qualityAuto = false; G.settings.quality = 'high'; G.applySettings();
  return { x: m.pos.x, z: m.pos.z, a: m.angle };
});
if (!at) { console.error('Mira is not in the square'); process.exit(3); }
const spot = await ev(async (m) => {
  // where he walks up to her: round her at 2.2 m, the spot from which the play camera behind him sees her head, chest and
  // both hands (rays from the lens; the well's roof, the people by her and he himself are in the way from most sides)
  const G = game, h = G.hero, M = P.npc('mira'), THREE = await import('three'), rc = new THREE.Raycaster();
  const mine = new Set(); M.rig.root.traverse((o) => mine.add(o));
  const pts = () => [M.rig.j.head, M.rig.j.torso, M.rig.j.armR.hand, M.rig.j.armL.hand].map((o) => o.getWorldPosition(new THREE.Vector3()));
  const put = (x, z) => { h.pos.set(x, G.physics.groundAt(x, z), z); h.angle = Math.atan2(m.x - x, m.z - z); h.onGround = true; h.vel?.set?.(0, 0, 0); h.resetMotion?.(); };
  const seen = () => {
    const C = G.camera, o = C.position.clone(); let n = 0;
    for (const q of pts()) {
      const dir = q.clone().sub(o), L = dir.length(); rc.set(o, dir.normalize()); rc.camera = C; rc.far = L - 0.05;
      const hit = rc.intersectObjects(G.scene.children, true).find((x) => !mine.has(x.object) && x.object.visible !== false && !x.object.isSprite && !x.object.isPoints);
      if (!hit) n++;
    }
    return n;
  };
  let best = null; const tried = [];
  for (let k = 0; k < 16; k++) {
    if (m.k != null && k !== m.k) continue;   // (SPOT=k: the same spot for before and after)
    const b = (m.a ?? 0) + (k / 16) * Math.PI * 2, x = m.x + Math.sin(b) * 2.2, z = m.z + Math.cos(b) * 2.2;
    put(x, z); for (let i = 0; i < 45; i++) G.step(1 / 30);
    if (Math.hypot(h.pos.x - x, h.pos.z - z) > 0.4) { tried.push([k, 'moved']); continue; }
    const n = seen(), sc = n - Math.min(k, 16 - k) * 0.01; tried.push([k, n]);
    if (!best || sc > best.sc) best = { sc, n, k, x, z };
  }
  put(best.x, best.z);
  for (let i = 0; i < 90; i++) G.step(1 / 30);
  return { best, tried, seen: seen() };
}, { ...at, k: process.env.SPOT ? +process.env.SPOT : null });
console.log('spot', JSON.stringify(spot));
// where Mira is in the picture (her feet, the top of her head, her right hand: the sheet's crops)
const where = () => ev(() => {
  const G = game, m = P.npc('mira'), C = G.camera, V = C.position.constructor, W = 1280, H = 720;
  const pr = (o, dy = 0) => { const v = o ? o.getWorldPosition(new V()) : new V(m.pos.x, m.pos.y, m.pos.z); v.y += dy; v.project(C); return [Math.round(((v.x + 1) / 2) * W), Math.round(((1 - v.y) / 2) * H)]; };
  return { feet: pr(null), head: pr(m.rig.j.head, 0.45), hand: pr(m.rig.j.armR.hand) };
});
await hideUI();
await shot('play');
res.playMira = await where();
const tg = await ev(() => { const t = P.target(); return t ? t.kind + ':' + (t.id || '') : null; });
console.log('E is for', tg);
await ev(() => { P.tap('KeyE', 0.1); for (let i = 0; i < 45; i++) game.step(1 / 30); });
const hers = await ev(() => {
  const M = P.npc('mira'), sp = () => { const s = game.camRig.speaker?.(); return s && s !== 'hero' && Math.hypot(s.x - M.pos.x, s.z - M.pos.z) < 0.6; };
  let n = 0; for (; !sp() && game.state === 'dialog' && n < 12; n++) { P.tap('KeyE', 0.05); for (let i = 0; i < 30; i++) game.step(1 / 30); }
  for (let i = 0; i < 45; i++) game.step(1 / 30);
  return { lines: n, hers: sp() };
});
console.log('her line', JSON.stringify(hers));
const talk = await ev(() => ({ state: game.state, with: [...(game.talkers || [])].map((a) => a.id || a.def?.id || '?'), target: game.camRig.talk?.()?.length || 0 }));
console.log('talk', JSON.stringify(talk));
await hideUI();
await shot('talk');
res.talkMira = await where();
// the same talk from a fixed lens (the game's own shot follows the crowd, which wanders differently run to run): the two
// of them side by side, from across the line between them, 2.6 m from its middle at chest height, on the side away from
// Gilbert: the two-shot the sheet compares
await ev(() => {
  const G = game, C = G.camera, h = G.hero, M = P.npc('mira'), V = C.position.constructor;
  const dx = M.pos.x - h.pos.x, dz = M.pos.z - h.pos.z, l = Math.hypot(dx, dz), ux = dx / l, uz = dz / l;
  const mx = (M.pos.x + h.pos.x) / 2, mz = (M.pos.z + h.pos.z) / 2;
  const gil = G.npcs.filter((n) => n !== M && n.pos && Math.hypot(n.pos.x - mx, n.pos.z - mz) < 4);
  const side = gil.reduce((s, n) => s + Math.sign((n.pos.x - mx) * -uz + (n.pos.z - mz) * ux), 0) > 0 ? -1 : 1;
  const c = new V(mx - uz * 2.6 * side, M.pos.y + 1.15, mz + ux * 2.6 * side);
  const L = new V(mx, M.pos.y + 0.95, mz);
  G.camRig.override = { pos: c, look: L }; G.step(1 / 30);
  C.position.copy(c); C.lookAt(L); C.updateMatrixWorld();
});
await shot('talk2');
res.talk2Mira = await where();
await ev(() => { game.camRig.override = null; });
await ev(() => { for (let n = 0; game.state !== 'play' && n < 400; n++) { P.tap('KeyE', 0.05); game.step(0.1); } game.step(0.5); });

// ---- the row
await ev(async ([cast, sp, pose, prop]) => {
  const G = game, CH = await import('./src/game/characters.js'), THREE = await import('three');
  const h = G.hero, M = P.npc('mira');
  // an open place of the square near her for the row (nothing within 5 m at knee and chest height: the close lenses stand
  // in it), the same in both runs: rays round each point of a 2.5 m grid, the most open, then the nearest to her
  {
    const rc = new THREE.Raycaster(), o = new THREE.Vector3(), d = new THREE.Vector3(); rc.camera = G.camera; rc.far = 5;
    const people = new Set(); for (const n of [...G.npcs, h]) n.rig?.root?.traverse((x) => people.add(x));
    let best = null;
    for (let gx = -6; gx <= 6; gx++) for (let gz = -6; gz <= 6; gz++) {
      const x = Math.round(M.pos.x) + gx * 2.5, z = Math.round(M.pos.z) + gz * 2.5, y = G.physics.groundAt(x, z);
      let free = 5;
      for (const hy of [0.4, 1.2]) for (let q = 0; q < 12; q++) {
        o.set(x, y + hy, z); d.set(Math.sin(q * Math.PI / 6), 0, Math.cos(q * Math.PI / 6)); rc.set(o, d);
        const hit = rc.intersectObjects(G.scene.children, true).find((i) => !people.has(i.object) && !i.object.isSprite && !i.object.isPoints && i.object.visible !== false);
        if (hit) free = Math.min(free, hit.distance);
      }
      // (and nothing over the row's own places, from where the first lies to where the last: a point inside a plinth sees out)
      for (let ox = -3.5; ox <= 3.5; ox += 0.7) {
        o.set(x + ox, y + 8, z); d.set(0, -1, 0); rc.set(o, d); rc.far = 12;
        const top = rc.intersectObjects(G.scene.children, true).find((i) => !people.has(i.object) && !i.object.isSprite && !i.object.isPoints && i.object.visible !== false);
        if ((top && y + 8 - top.distance > G.physics.groundAt(x + ox, z) + 0.15) || Math.abs(G.physics.groundAt(x + ox, z) - y) > 0.15) free = 0;
      }
      rc.far = 5;
      const s = free - Math.hypot(x - M.pos.x, z - M.pos.z) * 0.01;
      if (!best || s > best.s) best = { s, x, z, free };
    }
    window.__rowAt = best;
    h.pos.set(best.x, G.physics.groundAt(best.x, best.z + 4), best.z + 4); h.angle = Math.PI; h.onGround = true; h.vel?.set?.(0, 0, 0); h.resetMotion?.();
    for (let i = 0; i < 30; i++) G.step(1 / 30);
    h.pos.set(best.x, G.physics.groundAt(best.x, best.z + 4), best.z + 4); h.angle = Math.PI;
  }
  const a = h.angle, fx = Math.sin(a), fz = Math.cos(a), rx = Math.cos(a), rz = -Math.sin(a);
  window.__row = [];
  cast.forEach((n, i) => {
    const r = CH.createCharacter(n), o = (i - (cast.length - 1) / 2) * sp;
    const x = h.pos.x + fx * 4.0 - rx * o, z = h.pos.z + fz * 4.0 - rz * o;
    r.root.position.set(x, G.physics.groundAt(x, z), z); r.root.rotation.y = a + Math.PI;
    G.scene.add(r.root); window.__row.push({ n, r });
    if (prop === 'basket') {
      // (PROP=basket: the residents' basket in the right hand, as walkers.js CARRY.basket builds it and carrySet hangs it)
      const g = new THREE.Group(), m = (c) => new THREE.MeshStandardMaterial({ color: c, roughness: 0.9, side: THREE.DoubleSide });
      const wick = new THREE.Mesh(new THREE.CylinderGeometry(0.15, 0.115, 0.13, 10, 1, true), m('#b88a4a'));
      const base = new THREE.Mesh(new THREE.CylinderGeometry(0.115, 0.115, 0.02, 10), m('#8a6430'));
      const arch = new THREE.Mesh(new THREE.TorusGeometry(0.13, 0.014, 5, 12, Math.PI), m('#8a6430'));
      wick.position.y = -0.16; base.position.y = -0.22; arch.position.y = -0.1;
      g.add(wick, base, arch); r.j.armR.hand.add(g);
    }
  });
  window.__pose = () => {
    for (const n of G.npcs) if (n.rig?.root) n.rig.root.visible = false;
    h.rig.root.visible = false;
    for (const { r } of window.__row) {
      r.t = 0; r.noFidget = true; r.play('idle'); for (let i = 0; i < 30; i++) r.update(1 / 60, 0);
      if (pose === 'walk') { r.play('walk'); for (let i = 0; i < 37; i++) r.update(1 / 60, 1.6); }
      else if (/^talk/.test(pose)) { r.play('talk'); for (let i = 0; i < 70; i++) { r.gesture = +pose.slice(4) || 0; r.update(1 / 60, 0); } }
      r.root.updateMatrixWorld(true);
    }
  };
  window.__pose();
  G.step(0.3);
}, [CAST, +(process.env.SPACE || 1.25), POSE, process.env.PROP || '']);
async function frame(name, cam) {
  await ev((cam) => {
    const G = game, C = G.camera;
    window.__pose();
    for (const { n, r } of window.__row) r.root.visible = !cam?.who || n === cam.who;
    G.camRig.override = null;
    const c = new C.position.constructor(), L = new C.position.constructor();
    if (cam?.who) {
      const e = window.__row.find((x) => x.n === cam.who).r;
      (cam.hand ? e.j.armR.hand : e.j?.torso || e.root).getWorldPosition(L);
      const s = e.root.scale.y || 1, a = G.hero.angle + Math.PI + (cam.yaw || 0);
      c.set(L.x + Math.sin(a) * cam.fd * s, L.y + cam.up * s, L.z + Math.cos(a) * cam.fd * s); L.y -= (cam.hand ? 0.02 : 0.12) * s;
    } else {
      const h = G.hero, a = h.angle;
      L.set(h.pos.x + Math.sin(a) * 4, h.pos.y + 0.95, h.pos.z + Math.cos(a) * 4);
      c.set(h.pos.x - Math.sin(a) * 1.2, h.pos.y + 2.2, h.pos.z - Math.cos(a) * 1.2);
    }
    G.camRig.override = { pos: c, look: L };
    G.step(2.5); window.__pose();
    // (close: anything between the lens and the one framed is cut by the near plane; the row's play view as the game's)
    // (the lens put exactly where asked after the step: the rig's easing and its clearance keep it off a close mark)
    C.position.copy(c); C.lookAt(L); C.updateMatrixWorld();
    C.near = cam?.who ? Math.max(0.1, c.distanceTo(L) - 1.0) : 0.1; C.updateProjectionMatrix();
  }, cam);
  await shot(name);
}
await frame('row', null);
for (const n of CAST) {
  await frame(`c-${n}`, { who: n, fd: 2.7, up: 0.45 });
  await frame(`c3-${n}`, { who: n, fd: 2.7, up: 0.5, yaw: 0.7 });
  await frame(`h-${n}`, { who: n, fd: 0.95, up: 0.25, yaw: -0.45, hand: true });
}
fs.writeFileSync(path.join(OUT, `info-${TAG}.json`), JSON.stringify({ tag: TAG, query: process.env.QUERY || '', switch: on, pose: POSE, cast: CAST, talk, hers, spot, rowAt: await ev(() => window.__rowAt), prop: process.env.PROP || '', res, errs: errs.slice(0, 20) }, null, 1));
console.log('errors', errs.length, JSON.stringify(errs.slice(0, 5)).slice(0, 1500));
await browser.close();
