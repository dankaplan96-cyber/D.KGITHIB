// #68 with TALKCUT-613 (the main session, 7.12: "the island's merged meshes and the talk camera's new batch check get
// along"): every resident of Principal Island who stands outdoors is talked to as feedback-guard's TALKVIEW talks
// (Twinsen 1.4 m in front, the game's own talk shot, 1.5 s of frames, story kept still) from four talk starts, and judged
// as the guard judges: five rays from the lens to the face against every drawn opaque mesh that is nobody's (3 cut =
// hidden), and the face in the frame. Also: the camera's batch list holds the island's merged meshes (stage 6's cells),
// reading them throws nothing and costs under MS_MAX ms a talk.
// QS=<query> appended (e.g. QS='&talkcut613=old' to see what the check adds). Automated runtime only (SwiftShader).
import { launch, open, checker } from './lib/boot.mjs';
const { check, done } = checker({ info: 'always' });
const QS = process.env.QS || '', MS_MAX = +process.env.MS_MAX || 250;
const STARTS = [0, 2, 4, 6].map((k) => (k / 8) * Math.PI * 2);
const { browser, page } = await launch({ width: 960, height: 540 });
const ev = (f, a) => page.evaluate(f, a);
const errs = []; page.on('pageerror', (e) => errs.push(String(e.message || e)));
await open(page, '?nocine' + QS);
await page.click('[data-act="new"]');
if (await ev(() => game.screen === 'confirmnew')) await page.click('#confirmnew [data-act="newyes"]');
await page.waitForFunction(() => game.state === 'play' && game.room?.id === 'house', null, { timeout: 600000 });
await ev(() => { game.testFreeze = true; game.step(0.5); });
await ev(() => { game.enterRoom('p68', null, true); for (let i = 0; i < 40; i++) game.step(0.05); });
await page.waitForTimeout(6000);
await ev(() => game.step(1));

const who = await ev(() => game.npcs.filter((n) => /^p68_/.test(n.def?.id || '') && n.rig?.root?.visible !== false && !n.inside && !n.hidden).map((n) => n.def.id));
check('the island\'s residents are out to be talked to', who.length >= 10, { n: who.length, who });

const B = await ev(() => {
  const R = game.camRig, L = R.batches?.() || [], I = game.regions.built('p68')?.group;
  const inIsland = (o) => { for (let q = o; q; q = q.parent) if (q === I) return true; return false; };
  const mine = L.filter((m) => inIsland(m.mesh || m));
  return { all: L.length, island: mine.length, tris: mine.reduce((s, m) => { const g = (m.mesh || m).geometry; return s + ((g?.index?.count ?? g?.attributes?.position?.count ?? 0) / 3 | 0); }, 0) };
});
check('the talk camera\'s batch list holds the island\'s merged meshes', B.island > 0, B);

const res = await ev(async ({ who, STARTS }) => {
  const THREE = await import('three'), V = THREE.Vector3;
  const G = game, h = G.hero, cam = G.camera, R = G.camRig, out = [];
  const su = G.story.update; G.story.update = () => {}; const dc0 = G.doorCool; G.doorCool = 1e9;
  const chars = new Set(); for (const a of [h, ...G.npcs]) if (a?.rig?.root) chars.add(a.rig.root);
  const isChar = (o) => { for (let q = o; q; q = q.parent) if (chars.has(q)) return true; return false; };
  const vis = (o) => { for (let q = o; q; q = q.parent) if (!q.visible) return false; return true; };
  const meshes = []; G.scene.traverse((o) => { if ((o.isMesh || o.isInstancedMesh || o.isBatchedMesh) && !isChar(o) && !o.isSprite) { const m = Array.isArray(o.material) ? o.material[0] : o.material; if (m && !m.transparent && m.opacity !== 0 && m.colorWrite !== false && vis(o)) meshes.push(o); } });
  const ray = new THREE.Raycaster();
  for (const id of who) {
    const n = G.npcs.find((x) => x.def?.id === id); if (!n) continue;
    n.walkFrozen = true;
    let spot = null; const a0 = n.def?.angle ?? n.angle ?? 0;
    for (let k = 0; k < 12 && !spot; k++) { const a = a0 + (k % 2 ? 1 : -1) * Math.ceil(k / 2) * (Math.PI / 6), x = n.pos.x + Math.sin(a) * 1.4, z = n.pos.z + Math.cos(a) * 1.4; const g = G.physics.groundAt(x, z, n.pos.y + 1); if (!Number.isFinite(g) || Math.abs(g - n.pos.y) > 0.6 || G.physics.blockedAt(x, z, g + 0.3, 0.3)) continue; spot = { x, y: g, z }; }
    if (!spot) { out.push({ id, err: 'no spot' }); n.walkFrozen = false; continue; }
    const face = Math.atan2(n.pos.x - spot.x, n.pos.z - spot.z);
    for (let si = 0; si < STARTS.length; si++) {
      h.pos.set(spot.x, spot.y, spot.z); h.onGround = true; h.vy = 0;
      h.angle = face; for (let i = 0; i < 4; i++) G.frame(1 / 30, true);
      h.angle = face + STARTS[si]; for (let i = 0; i < 60; i++) G.step(1 / 30);
      h.angle = face; G.step(0.05);
      const eng = !!n.engage && !n.engaged; if (eng) n.engage();
      const tk0 = G.talkers, sp0 = G.speaker;
      G.talkers = new Set([n]); G.speaker = n;
      const t = performance.now(); let err = null, worst = 0;
      try { G.setState('dialog'); for (let i = 0; i < 45; i++) { const t1 = performance.now(); G.step(1 / 30); worst = Math.max(worst, performance.now() - t1); } } catch (e) { err = String(e?.message || e); }
      const ms = performance.now() - t;
      cam.updateMatrixWorld();
      const hd = n.rig.j.head.getWorldPosition(new V()), s = n.rig.root.scale.y || 1;
      const right = new V().subVectors(cam.position, hd).setY(0).normalize().cross(new V(0, 1, 0));
      const pts = [[0, 0.05], [0.09, 0.05], [-0.09, 0.05], [0, 0.17], [0, -0.07]].map(([r, u]) => hd.clone().addScaledVector(right, r * s).add(new V(0, u * s, 0)));
      const c = hd.clone().project(cam), inFrame = Math.abs(c.x) <= 0.98 && Math.abs(c.y) <= 0.98 && c.z <= 1;
      let cut = 0, by = '';
      for (const p of pts) { const d = p.clone().sub(cam.position), L = d.length(); ray.set(cam.position, d.normalize()); ray.near = Math.max(0.12, cam.near); ray.far = L - 0.12 * s; const x = ray.intersectObjects(meshes, false)[0]; if (x) { cut++; by ||= (x.object.name || x.object.parent?.name || x.object.type) + '@' + x.distance.toFixed(1); } }
      out.push({ id, start: si, cut, by, inFrame, ms: Math.round(ms), worst: Math.round(worst), err });
      G.setState('play'); G.talkers = tk0; G.speaker = sp0; if (eng) n.release(); G.step(0.05);
    }
    n.walkFrozen = false;
  }
  G.story.update = su; G.doorCool = dc0;
  return out;
}, { who, STARTS });

const nospot = res.filter((o) => o.err === 'no spot').map((o) => o.id);   // (listed, not judged: nowhere to stand 1.4 m before them — behind a counter, on a boat)
if (nospot.length) console.log('no place to stand before: ' + nospot.join(', '));
const bad = res.filter((o) => o.err && o.err !== 'no spot'), hid = res.filter((o) => !o.err && o.cut >= 3), off = res.filter((o) => !o.err && !o.inFrame);
const worst = res.reduce((m, o) => Math.max(m, o.worst || 0), 0);
console.log('talks ' + res.length + ' · hidden ' + hid.length + ' · out of frame ' + off.length + ' · worst step ' + worst + ' ms');
for (const o of [...hid, ...off, ...bad]) console.log('  ', JSON.stringify(o));
check('every talk opened and ran its 1.5 s without an error', bad.length === 0 && errs.length === 0, { bad: bad.slice(0, 5), errs: errs.slice(0, 3) });
check('no resident\'s face is hidden behind a mesh in the talk shot (3 of 5 rays cut)', hid.length === 0, hid.slice(0, 8));
check('every resident\'s face is in the frame', off.length === 0, off.slice(0, 8));
check(`no step of a talk on the island takes over ${MS_MAX} ms (the batch rays over the merged cells)`, worst <= MS_MAX, { worst });
await browser.close();
done();
