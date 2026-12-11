// CAMSCENE-613 (owner's play, chapter 3 on Zeelich's platform, with a photo): after Vesk rides the lift down and his
// ship climbs away, Baldino speaks (c2_ship_bal2, c2_after_bal / c2_after_bal_r; in person or over the radio). The
// camera sat under the platform's wooden beams at a low angle: the beams filled the top half of the picture and
// Twinsen showed only as the blue x-ray silhouette. Owner's rule J (docs/lba-maturity/PUZZLE-CLARITY.he.md): in every
// scene and dialogue the camera shows Twinsen and the speaker, and nothing hides them.
// Staged: chapter 3's fixture (base-05) by Continue, the flags set up to c2_shield, Twinsen talks to Vesk by E (the
// camera beats on: revealForce), every line answered, the descent and the ship's launch stepped at 30 Hz, until
// Baldino's first line after it is up. Then 1.5 s of that talk: every frame Twinsen's chest and head checked by rays
// from the lens against every drawn opaque mesh that is nobody's (characters excluded), and his chest in the frame.
// PART=old|new|both (default both). EXPLORE=1: Twinsen moved round Vesk's place and the gate during the talk, the talk
// camera fresh at each, measured. UNFROZEN=1: the descent run in real time. CAM=lba|follow|free. Captures: captures/camscene613/{old,new}.png (1280x720). Automated runtime only (SwiftShader).
// SERVE=1 serves this checkout.
import { launch, open, checker } from './lib/boot.mjs';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const { check, done } = checker({ info: 'always' });
const HERE = path.dirname(fileURLToPath(import.meta.url));
const CAP = path.join(HERE, '../captures/camscene613');
const PART = process.env.PART || 'both', CAM = process.env.CAM || null;   // (CAM=lba|follow|free: the camera setting; default the save's own, Follow)
const fx = (f) => JSON.parse(fs.readFileSync(path.join(HERE, 'fixtures/campaign', f + '.save.json'), 'utf8')).origins.flatMap((o) => o.localStorage).find((kv) => kv.name === 'lba3_save_v1').value;
fs.mkdirSync(CAP, { recursive: true });

async function run(q, tag) {
  const { browser, page } = await launch({ width: 1280, height: 720 });
  const ev = (f, a) => page.evaluate(f, a);
  await page.context().addInitScript(() => { window.LBA_EN_ONLY = true; });
  await open(page, q);
  await ev((v) => localStorage.setItem('lba3_save_v1', v), fx('base-05'));
  const load = await ev(async (CAM) => {
    const G = game; G.testFreeze = false; G.startContinue(); const t0 = performance.now();
    while ((G._loadingAreas || G.state !== 'play' || G.trans) && performance.now() - t0 < 300000) { await new Promise((r) => setTimeout(r, 100)); if (G.state === 'dialog' && !G._loadingAreas && !G.trans) G.input.taps.add('KeyE'); }
    G.testFreeze = true; P.settle();
    if (CAM) { G.settings.camera = CAM; G.applySettings(); G.camRig.cut = false; G.step(0.5); }
    return { state: G.state, room: G.room?.id ?? 'outdoor', ch: G.flags.chapterKey, cam: G.camRig.mode };
  }, CAM);
  // the flags up to c2_shield (the chapter's steps before the platform), Vesk on the platform; then the talk by E
  const pre = await ev(() => {
    const G = game, f = G.flags;
    Object.assign(f, { c2_started: true, c2_plan: true, c2_planTaken: true, c2_planBack: true, c2_cyl: true, c2_okuOK: true, c2_naraSaw: true, c2_cog: true, c2_mill_north: true, c2_mill_east: true, c2_mill_south: true, c2_key: true, c2_zoeStart: true, c2_broadcast: true });
    G.story.applyFlags(); G.step(0.3);
    G.story.cur.shieldDown(true); G.step(0.3); P.settle();
    const v = G.npcs.find((n) => n.def?.id === 'vesk'), h = G.hero;
    if (!v?.present) return { err: 'no vesk' };
    G.revealForce = true;   // (the camera beats are off under the tests' fixed stepping unless asked for)
    h.pos.set(v.pos.x + Math.sin(v.angle) * 1.4, v.pos.y, v.pos.z + Math.cos(v.angle) * 1.4); h.onGround = true; h.vy = 0;
    h.angle = Math.atan2(v.pos.x - h.pos.x, v.pos.z - h.pos.z); G.camRig.lba.init = false; G.step(0.5);
    P.tap('KeyE', 0.05);
    window.__said = []; window.__trace = [];
    // (each line answered after ~1 s; the descent and the launch run, stepped at 30 Hz or, UNFROZEN=1, in real time)
    window.__go = async (until, max, real) => {
      let last = performance.now();
      if (real) G.testFreeze = false;
      for (let i = 0; i < max; i++) {
        const sp = G.speaker?.def?.id ?? (G.speaker === G.hero ? 'hero' : G.speaker ? '?' : null);
        if (until()) { if (G.state === 'dialog') __said.push('at:' + sp); break; }
        if (G.state === 'dialog' && i % 30 === 29) { __said.push(sp); G.input.taps.add('KeyE'); }
        if (i % 10 === 0) __trace.push([+G.time.toFixed(2), G.state, !!G.reveal?.on, +(G.reveal?.w ?? 0).toFixed(2), !!G.reveal?.rel, +G.camera.position.y.toFixed(2), !!G.story.cur.ship]);
        if (real) { await new Promise((r) => setTimeout(r, 33)); } else G.step(1 / 30);
      }
      G.testFreeze = true;
    };
    return {};
  });
  const REAL = !!process.env.UNFROZEN;
  // (mid-descent: the lift lowering under the beat's low view; a picture of it)
  await ev(({ REAL }) => __go(() => game.flags.c2_veskDown || (game.state === 'cutscene' && game.story.cur.npc('vesk') && Math.hypot(game.story.cur.npc('vesk').pos.x - game.rooms.zeelich.platform.pad.x, game.story.cur.npc('vesk').pos.z - game.rooms.zeelich.platform.pad.z) < 0.3), REAL ? 600 : 2400, REAL), { REAL });
  await ev(() => { game.renderer.render(); });
  await page.screenshot({ path: path.join(CAP, tag + '-descent.png') });
  await ev(({ REAL }) => __go(() => game.flags.c2_veskDown && game.state === 'dialog' && game.cutscene == null, REAL ? 1200 : 2400, REAL), { REAL });
  const staged = await ev(() => {
    const G = game, f = G.flags, h = G.hero, said = __said;
    const Z = G.rooms.zeelich, pl = Z.platform, r2 = (o) => o && [o.x, o.y, o.z].map((x) => +(+x || 0).toFixed(2));
    const geo = { talkers: [...(G.talkers || [])].map((n) => [n.def?.id, n.present, r2(n.pos)]), talk: (G.camRig.talk?.() || []).map(r2), pad: r2(pl.pad), gate: r2(pl.gate), platY: pl.y, cam: r2(G.camera.position) };
    return { geo, trace: __trace, down: !!f.c2_veskDown, state: G.state, said, bal: !!G.npcs.find((n) => n.def?.id === 'baldino')?.present, hero: h.pos.toArray().map((x) => +x.toFixed(2)), text: (document.querySelector('#dialog')?.textContent || '').slice(0, 90) };
  });
  if (process.env.EXPLORE) {
    const ex = await ev(async () => {
      const THREE = await import('three'), V = THREE.Vector3;
      const G = game, h = G.hero, cam = G.camera, out = [], b = G.npcs.find((n) => n.def?.id === 'baldino');
      const chars = new Set(); for (const a of [h, ...G.npcs]) if (a?.rig?.root) chars.add(a.rig.root);
      const isChar = (o) => { for (let p = o; p; p = p.parent) if (chars.has(p)) return true; return false; };
      const meshes = []; G.scene.traverse((o) => { if ((o.isMesh || o.isInstancedMesh || o.isBatchedMesh) && !isChar(o)) { const m = Array.isArray(o.material) ? o.material[0] : o.material; if (m && !m.transparent && m.colorWrite !== false) meshes.push(o); } });
      const ray = new THREE.Raycaster(); const st = G.story.update; G.story.update = () => {};
      const spots = []; for (let k = 0; k < 12; k++) for (const r of [1.4, 3]) spots.push([2446.5 + Math.sin(k * Math.PI / 6) * r, -4.5 + Math.cos(k * Math.PI / 6) * r]);
      for (const [x, z] of spots) {
        h.pos.set(x, G.physics.groundAt(x, z, 8), z); h.angle = Math.atan2(2457 - x, -13 - z); G.camRig.tk = null; G.camRig.lba.init = false; if (G.camRig.ch) G.camRig.ch.init = false;
        for (let i = 0; i < 45; i++) G.step(1 / 30);
        cam.updateMatrixWorld(); const p = new V(h.pos.x, h.pos.y + 1.0, h.pos.z), d = p.clone().sub(cam.position), L = d.length(); ray.set(cam.position, d.normalize()); ray.far = L - 0.3; const hit = ray.intersectObjects(meshes, false)[0];
        out.push({ at: [+x.toFixed(1), +z.toFixed(1), +h.pos.y.toFixed(2)], st: G.state, talk: (G.camRig.talk?.() || []).length, cam: cam.position.toArray().map((v) => +v.toFixed(2)), up: +(cam.position.y - h.pos.y).toFixed(2), hit: hit ? (hit.object.name || hit.object.parent?.name || hit.object.type) + '@' + hit.distance.toFixed(1) : '' });
      }
      G.story.update = st; return out;
    });
    console.log('EXPLORE ' + JSON.stringify(ex));
  }
  // 1.5 s of the talk, every frame judged; the picture at the end
  const seen = await ev(async () => {
    const THREE = await import('three'), V = THREE.Vector3;
    const G = game, h = G.hero, cam = G.camera, out = [];
    const chars = new Set(); for (const a of [h, ...G.npcs]) if (a?.rig?.root) chars.add(a.rig.root);
    const isChar = (o) => { for (let p = o; p; p = p.parent) if (chars.has(p)) return true; return false; };
    const vis = (o) => { for (let p = o; p; p = p.parent) if (!p.visible) return false; return true; };
    const ray = new THREE.Raycaster();
    for (let i = 0; i < 45 && G.state === 'dialog'; i++) {
      G.step(1 / 30);
      if (i % 5 !== 4) continue;
      const meshes = []; G.scene.traverse((o) => { if ((o.isMesh || o.isInstancedMesh || o.isBatchedMesh) && !isChar(o) && !o.isSprite) { const m = Array.isArray(o.material) ? o.material[0] : o.material; if (m && !m.transparent && m.opacity !== 0 && m.colorWrite !== false && vis(o)) meshes.push(o); } });
      cam.updateMatrixWorld();
      let cut = 0, by = '';
      for (const hy of [1.0, 1.5]) {
        const p = new V(h.pos.x, h.pos.y + hy, h.pos.z), d = p.clone().sub(cam.position), L = d.length();
        ray.set(cam.position, d.normalize()); ray.near = Math.max(0.12, cam.near); ray.far = L - 0.3;
        const x = ray.intersectObjects(meshes, false)[0]; if (x) { cut++; by ||= (x.object.name || x.object.parent?.name || x.object.type) + '@' + x.distance.toFixed(1); }
      }
      const c = new V(h.pos.x, h.pos.y + 1.0, h.pos.z).project(cam);
      const sil = !!h.rig.silhouette && h.rig.silhouette.visible !== false;
      out.push({ cut, by, inFrame: Math.abs(c.x) <= 0.95 && Math.abs(c.y) <= 0.95 && c.z < 1, ndc: [+c.x.toFixed(2), +c.y.toFixed(2)], sil, cam: cam.position.toArray().map((v) => +v.toFixed(2)), up: +(cam.position.y - h.pos.y).toFixed(2), d: +Math.hypot(cam.position.x - h.pos.x, cam.position.z - h.pos.z).toFixed(2), sp: G.speaker?.def?.id ?? '?', state: G.state, beat: !!G.reveal?.on, mode: G.camRig.mode, tk: !!G.camRig.tk });
    }
    G.frame?.(1 / 60, true); G.renderer.render();
    return out;
  });
  await page.screenshot({ path: path.join(CAP, tag + (CAM ? '-' + CAM : '') + '.png') });
  await browser.close();
  return { load, pre, staged, seen };
}

// (NOT REPRODUCED, 11.12: in every staging tried — Follow, Free and Fixed cameras; stepped at 30 Hz and in real time;
//  Twinsen at 24 spots round Vesk's place and 10 by the gate — the talk camera stood 2-8 m over him with a clear line.
//  So this is a measurement, not a guard: it checks the staging reached Baldino's talk and prints what it saw)
const hidden = (r) => r.seen.filter((s) => s.cut > 0 || !s.inFrame).length;
for (const [q, tag] of [['?camscene613=old', 'old'], ['', 'new']]) {
  if (PART !== tag && PART !== 'both') continue;
  const r = await run(q, tag);
  console.log(tag.toUpperCase() + ' ' + JSON.stringify(r));
  check(`${tag}: Vesk down, Baldino's talk up after the launch`, r.staged.down && r.seen.length > 0, r.staged.said);
  console.log(`MEASURE ${tag}: talk frames with Twinsen hidden or out of the frame: ${hidden(r)}/${r.seen.length}; camera over him ${r.seen.map((s) => s.up).join(',')} m; beat on ${r.seen.some((s) => s.beat)}`);
}
done();
