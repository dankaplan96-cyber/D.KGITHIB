// TALKRAY-512 (GEN-323 / P-C, row 77; feedback-guard TALKVIEW found Marda's face behind a street lamp's head in ch10):
// the favoured talk shot's search (camera.js _favPose, as a talk and a story's speech ask it: camRig.speechShot) tries
// the spot it settles on against the merged draw batches (a lamp's head, an awning) by their own triangles.
// Every person out on Citadel at a new game, each turned 8 ways with Twinsen 1.4 m in front: the shot the search gives,
// with the batches asked (the default) and without (camRig.batches taken away, as before), each judged by three's own
// Raycaster against every batch shown (2 of 4 rays to the face cut = covered).
//   A  the default: no shot with the speaker's face covered by a batch (where the search found a shot)
//   B  the old way (no batches asked) covers at least one: the check sees what it fixes (proof, not a fault)
//   C  cost: what the batches add to a search (the same search timed with and without them), after the first, under
//      2 ms at the median, 10 ms at the 95th percentile (this host's CPU; a search runs once a talk or a change of speaker, not a frame)
// Automated runtime only (SwiftShader). SERVE=1 serves this checkout.
import { launch, open, checker } from './lib/boot.mjs';
const { check, done } = checker();
const { browser, page } = await launch({ width: 960, height: 540 });
const ev = (f, a) => page.evaluate(f, a);
await open(page, '?nocine' + (process.env.QUERY ? '&' + process.env.QUERY : ''));
await page.click('[data-act="new"]');
if (await ev(() => game.screen === 'confirmnew')) await page.click('#confirmnew [data-act="newyes"]');
await page.waitForFunction(() => game.state === 'play', null, { timeout: 600000 });
const r = await ev(async () => {
  const THREE = await import('three');
  const G = game, C = G.camRig, V = THREE.Vector3, h = G.hero;
  G.exitRoom({ x: -42, z: 8 }, true, true); for (let i = 0; i < 20; i++) G.step(0.05);
  G.story.update = () => {}; G.testFreeze = true;
  const B = C.batches(), rc = new THREE.Raycaster();
  const head = (a) => { const v = a.rig.j.head.getWorldPosition(new V()); return { x: v.x, y: v.y + 0.05 * (a.rig.root.scale.y || 1), z: v.z, s: a.rig.root.scale.y || 1 }; };
  const covered = (p, fi) => { let cut = 0; const R = new V().subVectors(p, new V(fi.x, fi.y, fi.z)).setY(0).normalize().cross(new V(0, 1, 0)); for (const [r, u] of [[0, 0], [0.09, 0], [-0.09, 0], [0, 0.12]]) { const q = new V(fi.x + R.x * r * fi.s, fi.y + u * fi.s, fi.z + R.z * r * fi.s); const d = q.clone().sub(p); const L = d.length(); rc.set(p, d.normalize()); rc.near = 0.1; rc.far = L - 0.14 * fi.s; if (rc.intersectObjects(B, false).length) cut++; } return cut >= 2; };
  const ppl = G.npcs.filter((n) => n.present !== false && n.pos && n.rig?.root?.visible && n.rig?.j?.head && Math.abs(n.pos.x) < 300 && Math.abs(n.pos.z) < 300);
  const out = { people: ppl.length, shots: 0, none: 0, newCov: [], oldCov: [], ms: [], msOld: [] };
  const keepB = C.batches;
  for (const n of ppl) {
    const x0 = n.pos.x, z0 = n.pos.z, a0 = n.angle;
    for (let k = 0; k < 8; k++) {
      const a = (k / 8) * Math.PI * 2, hx = x0 + Math.sin(a) * 1.4, hz = z0 + Math.cos(a) * 1.4, g = G.physics.groundAt(hx, hz, n.pos.y + 1);
      if (!Number.isFinite(g) || Math.abs(g - n.pos.y) > 0.6 || G.physics.blockedAt(hx, hz, g + 0.3, 0.3)) continue;
      h.pos.set(hx, g, hz); h.angle = Math.atan2(x0 - hx, z0 - hz); n.angle = a;
      h.rig.root.position.copy(h.pos); h.rig.root.rotation.y = h.angle; n.rig.root.rotation.y = n.angle; G.scene.updateMatrixWorld(true);
      const fi = head(n);
      C.batches = keepB; const t = performance.now(); const sNew = C.speechShot(h, n); out.ms.push(performance.now() - t);
      C.batches = null; const t2 = performance.now(); const sOld = C.speechShot(h, n); out.msOld.push(performance.now() - t2); C.batches = keepB;
      if (!sNew) { out.none++; continue; }
      out.shots++;
      const id = `${n.def?.id}@${k}`;
      if (covered(sNew.pos, fi)) out.newCov.push(id);
      if (sOld && covered(sOld.pos, fi)) out.oldCov.push(id);
    }
    n.angle = a0;
  }
  // (the cost the batches add: each search's time with them less the same search's without)
  const add = out.ms.map((t, i) => t - out.msOld[i]); add.shift(); add.sort((a, b) => a - b);
  out.p95 = +(add[Math.floor(add.length * 0.95)] || 0).toFixed(2); out.med = +(add[add.length >> 1] || 0).toFixed(2);
  const o = out.msOld.slice(1).sort((a, b) => a - b); out.searchMed = +(o[o.length >> 1] || 0).toFixed(2); delete out.ms; delete out.msOld;
  return out;
});
console.log(JSON.stringify(r));
check('A. the default: no talk shot with the speaker\'s face behind a merged batch', r.shots > 20 && r.newCov.length === 0, { people: r.people, shots: r.shots, none: r.none, covered: r.newCov.slice(0, 8) });
check('B. without the batches asked (as before) at least one face is covered: the check sees what it fixes', r.oldCov.length > 0, { covered: r.oldCov.length, some: r.oldCov.slice(0, 8) });
check('C. the batches add under 2 ms to a search at the median and under 10 ms at the 95th percentile (a search runs once a talk or a change of speaker; the grid of a batch is built the first time a ray nears it)', r.med < 2 && r.p95 < 10, { addMed: r.med, addP95: r.p95, searchMed: r.searchMed });
await browser.close();
done();
