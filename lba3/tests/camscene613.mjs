// CAMSCENE-613 (owner's play, chapter 3 on Zeelich's platform, with a photo): after Vesk rides the lift down and his
// ship climbs away, Baldino speaks (c2_ship_bal2, c2_after_bal / c2_after_bal_r; in person or over the radio). The
// camera sat under the platform's wooden beams at a low angle: the beams filled the top half of the picture and
// Twinsen showed only as the blue x-ray silhouette. Owner's rule J (docs/lba-maturity/PUZZLE-CLARITY.he.md): in every
// scene and dialogue the camera shows Twinsen and the speaker, and nothing hides them.
// The photo showed the full HUD (play) and the see-through silhouette: the play camera looking at him through the
// derrick's girts over the lift. Fixed (?camscene613=old: as before): the derrick's legs and bracing fade while they
// cross the line from the camera to his chest (zeelich.js derrickFade); Baldino walks up from the gate once Vesk is down,
// so his lines after the launch are said in the shot (chapter2.js place).
// Staged: chapter 3's fixture (base-05) by Continue, the flags set up to c2_shield, Twinsen talks to Vesk by E (the
// camera beats on: revealForce), every line answered, the descent and the launch stepped at 30 Hz, to Baldino's first
// line after it. Judged (rays from the lens to his chest and head against every drawn opaque mesh that is nobody's; a
// faded mesh is see-through, as drawn): during Baldino's line (Twinsen and Baldino seen and in the frame); after the
// chain in play; and with Twinsen at 24 spots round the lift (the camera fresh at each).
// PART=old|new|both (default both). UNFROZEN=1: the descent in real time. CAM=lba|follow|free.
// Captures: captures/camscene613/{descent,talk,after}-{old,new}.png (1280x720). Automated runtime only (SwiftShader).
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
  // the judge: Twinsen's chest and head against every drawn opaque mesh that is nobody's (a faded one is see-through, as
  // drawn), his chest in the frame; Baldino's head in the frame and its line clear
  await ev(async () => {
    const THREE = await import('three'), V = THREE.Vector3, G = game, h = G.hero, cam = G.camera, ray = new THREE.Raycaster();
    const chars = new Set(); for (const a of [h, ...G.npcs]) if (a?.rig?.root) chars.add(a.rig.root);
    const isChar = (o) => { for (let p = o; p; p = p.parent) if (chars.has(p)) return true; return false; };
    const vis = (o) => { for (let p = o; p; p = p.parent) if (!p.visible) return false; return true; };
    const r2 = (v) => v.toArray().map((x) => +x.toFixed(2));
    window.__look = () => {
      const meshes = []; G.scene.traverse((o) => { if ((o.isMesh || o.isInstancedMesh || o.isBatchedMesh) && !isChar(o) && !o.isSprite) { const m = Array.isArray(o.material) ? o.material[0] : o.material; if (m && !m.transparent && m.opacity !== 0 && m.colorWrite !== false && vis(o)) meshes.push(o); } });
      cam.updateMatrixWorld();
      const line = (p) => { const d = p.clone().sub(cam.position), L = d.length(); ray.set(cam.position, d.normalize()); ray.near = Math.max(0.12, cam.near); ray.far = L - 0.3; const x = ray.intersectObjects(meshes, false)[0]; return x ? (x.object.name || x.object.parent?.name || x.object.type) + '@' + x.distance.toFixed(1) : ''; };
      const inF = (p) => { const c = p.clone().project(cam); return Math.abs(c.x) <= 0.95 && Math.abs(c.y) <= 0.95 && c.z < 1; };
      const chest = new V(h.pos.x, h.pos.y + 1.0, h.pos.z), head = new V(h.pos.x, h.pos.y + 1.5, h.pos.z);
      const b = G.npcs.find((n) => n.def?.id === 'baldino'), bh = b?.rig?.j?.head ? b.rig.j.head.getWorldPosition(new V()) : null;
      return { st: G.state, sp: G.speaker?.def?.id ?? (G.speaker === h ? 'hero' : '?'), cut: [line(chest), line(head)].filter(Boolean), inFrame: inF(chest), bal: bh ? { inFrame: inF(bh), cut: line(bh), d: +Math.hypot(b.pos.x - h.pos.x, b.pos.z - h.pos.z).toFixed(1) } : null, up: +(cam.position.y - h.pos.y).toFixed(2), cam: r2(cam.position), hero: r2(h.pos) };
    };
  });
  const snap = async (name) => { await ev(() => { game.frame?.(1 / 60, true); game.renderer.render(); }); await page.screenshot({ path: path.join(CAP, `${name}-${tag}${CAM ? '-' + CAM : ''}.png`) }); };
  // during Baldino's first line after the launch: 5 s held on it (he may still be walking up), judged over its last 1.5 s
  const talk = await ev(() => { const G = game, out = []; for (let i = 0; i < 150 && G.state === 'dialog'; i++) { G.step(1 / 30); if (i >= 105 && i % 5 === 4) out.push(__look()); } return out; });
  await snap('talk');
  // after the chain: play. The two-shot is held while he stands (CAM-AFTERTALK, up to 8 s), then the play camera: 10 s on,
  // every 1/6 s judged (`held` the first 1.5 s, `after` the last 1.5 s)
  const after = await ev(() => { const G = game; P.settle(); const out = []; for (let i = 0; i < 300; i++) { G.step(1 / 30); if (i % 5 === 4) out.push(__look()); } return out; });
  const held = after.slice(0, 9); after.splice(0, after.length - 9);
  await snap('after');
  // at the lift: Twinsen round the pad, 2.2 to 4.2 m from it, turned toward where the ship went; the camera fresh at each
  const lift = await ev(() => {
    const G = game, h = G.hero, out = [];
    for (let k = 0; k < 8; k++) for (const r of [2.2, 3.0, 4.2]) {
      const pad = G.rooms.zeelich.platform.pad, x = pad.x + Math.sin(k * Math.PI / 4 + 0.39) * r, z = pad.z + Math.cos(k * Math.PI / 4 + 0.39) * r;
      h.pos.set(x, G.physics.groundAt(x, z, 8), z); h.angle = Math.atan2(pad.x + 7 - x, pad.z - 13 - z); h.onGround = true; h.vy = 0;
      G.camRig.tk = null; G.camRig.lba.init = false; if (G.camRig.ch) G.camRig.ch.init = false;
      for (let i = 0; i < 45; i++) G.step(1 / 30);
      out.push(__look());
    }
    return out;
  });
  const seen = { talk, held, after, lift };
  await browser.close();
  return { load, pre, staged, seen };
}

const hid = (L) => L.filter((s) => s.cut.length || !s.inFrame);
for (const [q, tag] of [['?camscene613=old', 'old'], ['', 'new']]) {
  if (PART !== tag && PART !== 'both') continue;
  const r = await run(q, tag);
  console.log(tag.toUpperCase() + ' ' + JSON.stringify(r));
  const S = r.seen, balOut = S.talk.filter((s) => !s.bal?.inFrame || s.bal?.cut);
  check(`${tag}: Vesk down, Baldino's talk up after the launch`, r.staged.down && S.talk.length > 0, r.staged.said);
  console.log(`MEASURE ${tag}: Baldino's line: Twinsen hidden/out ${hid(S.talk).length}/${S.talk.length}, Baldino out of the frame or hidden ${balOut.length}/${S.talk.length} (at ${S.talk.at(-1)?.bal?.d} m); held after the chain: hidden ${hid(S.held).length}/${S.held.length}, camera ${S.held.at(-1)?.up} m over him; the play camera after it: hidden ${hid(S.after).length}/${S.after.length}, camera ${S.after.at(-1)?.up} m over him; at the lift: hidden at ${hid(S.lift).length}/${S.lift.length} spots ${JSON.stringify(hid(S.lift).map((s) => [s.hero, s.cut]))}`);
  if (tag === 'old') check('old: the finding reproduced (Baldino off the shot of his own line, or the derrick across the line to Twinsen at the lift)', balOut.length > 0 || hid(S.lift).length > 0);
  else {
    check('during Baldino\'s line Twinsen is seen (no mesh on the chest or head ray) and in the frame', S.talk.length > 0 && !hid(S.talk).length, S.talk.slice(-2));
    check('during Baldino\'s line Baldino is in the frame and seen (rule J)', S.talk.length > 0 && !balOut.length, S.talk.slice(-2));
    check('the two-shot held after the chain: Twinsen seen and in the frame', S.held.length > 0 && !hid(S.held).length, S.held.slice(-2));
    check('then the play camera: Twinsen seen, the camera at its normal height (over 4 m above him)', S.after.length > 0 && !hid(S.after).length && S.after.every((s) => s.up > 4), S.after.slice(-2));
    check('at the lift: from every spot round the pad Twinsen is seen and the camera over 4 m above him', !hid(S.lift).length && S.lift.every((s) => s.up > 4), hid(S.lift));
  }
}
done();
