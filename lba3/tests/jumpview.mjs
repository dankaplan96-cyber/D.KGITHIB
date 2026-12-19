// JUMPVIEW (GEN-323 / P-B, row 64: "the 3rd stone covered by a pillar" in the crystal galleries, fixed there by STUCK-251's
// glass pillar): at every place in the game built to be crossed by jumps (the runs tests/jumpreach.mjs climbs: the
// Whispering Cliffs' stones, Zeelich's old mill stair-stones, the deep installation's three sets of stepping stones, the
// goats' ledges by Lhar's icefall), Twinsen stood on each stone facing the next (on the first: 2.5 m before it), the
// play camera at the user's settings (Follow, Medium, Classic: camwalk.js CW.setup) left 1.5 s; then rays from the lens
// to 13 points over the next stone's top (its middle, rings at 0.45 and 0.8 of its radius) against every drawn opaque
// mesh that is no character's. FAIL: more than half of them cut (the top hidden), or the next stone's middle out of the
// frame. Placed (ISO), the story kept still. SHOTS=<dir>: a picture of each failure.
// Automated runtime only (SwiftShader). SERVE=1 serves this checkout.
import { launch, open, menu, checker } from './lib/boot.mjs';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
const { check, done } = checker({ info: 'always' });
const SHOTS = process.env.SHOTS || '';
const { browser, page } = await launch({ width: 960, height: 540 });
const ev = (f, a) => page.evaluate(f, a);
await open(page, '?nocine' + (process.env.QUERY ? '&' + process.env.QUERY : ''));
await menu(page, 'new');
await page.addScriptTag({ path: fileURLToPath(new URL('./lib/camwalk.js', import.meta.url)) });
const setup = await ev(() => CW.setup());
console.log('ISO  Twinsen placed on each stone (the story kept still); the areas entered by exitRoom / enterRoom');
await ev(async (PROOF) => {
  const THREE = await import('three');
  const G = game;
  G.story.update = () => {}; G.testFreeze = true;
  window.__jvProof = PROOF;
  window.JV = {
    // the view from where the camera is now to stone s's top: { off } or { cut, by }
    judge(s) {
      const cam = G.camera, V = THREE.Vector3, ray = new THREE.Raycaster(), h = G.hero;
      const chars = new Set(); for (const a of [h, ...G.npcs]) if (a?.rig?.root) chars.add(a.rig.root);
      const isChar = (o) => { for (let q = o; q; q = q.parent) if (chars.has(q)) return true; return false; };
      const vis = (o) => { for (let q = o; q; q = q.parent) if (!q.visible) return false; return true; };
      const meshes = []; G.scene.traverse((o) => { if ((o.isMesh || o.isInstancedMesh) && !o.isSprite && !o.userData.shadowProxy && !isChar(o)) { const m = Array.isArray(o.material) ? o.material[0] : o.material; if (m && !(m.transparent && m.opacity < 0.5) && m.colorWrite !== false && m.visible !== false && vis(o)) meshes.push(o); } });
      cam.updateMatrixWorld();
      const top = new V(s.x, s.y + 0.03, s.z), c = top.clone().project(cam);
      if (c.z > 1 || Math.abs(c.x) > 0.98 || Math.abs(c.y) > 0.98) return { off: true };
      // (13 points over the top: its middle, a ring of 4 at 0.45 of its radius and a ring of 8 at 0.8, so a thin post or
      //  a rock's sliver near the lens covers a few of them, not all: the top hidden when more than half are cut)
      const R0 = s.r || 0.6, pts = [top];
      for (const [rf, n] of [[0.45, 4], [0.8, 8]]) for (let q = 0; q < n; q++) { const a = (q / n) * Math.PI * 2 + (n === 4 ? Math.PI / 4 : 0); pts.push(new V(s.x + Math.sin(a) * R0 * rf, s.y + 0.03, s.z + Math.cos(a) * R0 * rf)); }
      let cut = 0, by = '';
      const marks = [];
      for (const p of pts) {
        const d = p.clone().sub(cam.position), L = d.length();
        ray.set(cam.position, d.normalize()); ray.near = Math.max(0.12, cam.near); ray.far = L - 0.08;
        const hit = ray.intersectObjects(meshes, false)[0];
        if (hit) { cut++; by ||= (hit.object.name || hit.object.parent?.name || hit.object.type) + '@' + hit.distance.toFixed(1) + ' at ' + hit.point.toArray().map((v) => v.toFixed(1)).join(','); }
        const q = p.clone().project(cam); marks.push([+((q.x * 0.5 + 0.5) * innerWidth).toFixed(0), +((-q.y * 0.5 + 0.5) * innerHeight).toFixed(0), hit ? 1 : 0]);
      }
      return { marks, cut, of: pts.length, hidden: cut * 2 > pts.length, by, cam: cam.position.toArray().map((v) => +v.toFixed(1)) };
    },
    // as a player climbs it (tests/jumpreach.mjs's goats' climb): from start, walked to the brink of each stone and hopped
    // by keys (P.go, P.hopTo); at each brink, standing 1 s with the play camera as it came, the next stone judged
    byInput(stones, start, label, stopAt = -1) {
      const h = G.hero, out = { label: label + ' (by keys)', n: stones.length, judged: 0, hid: [], off: [], fell: 0, lost: null };
      h.pos.set(start.x, G.physics.groundAt(start.x, start.z, stones[0].y + 2), start.z); G.step(0.3); P.settle();
      for (let i = 0; i < stones.length; i++) {
        const s = stones[i], prev = i ? stones[i - 1] : null;
        if (prev) { const dl = Math.hypot(s.x - prev.x, s.z - prev.z), e = Math.max(0, (prev.r || 0.6) - 0.35); P.go(prev.x + ((s.x - prev.x) / dl) * e, prev.z + ((s.z - prev.z) / dl) * e, { tol: 0.12, maxT: 3 }); }
        else P.go(s.x + (start.x - s.x) * 0.5, s.z + (start.z - s.z) * 0.5, { tol: 0.3, maxT: 6 });
        P.face(s.x, s.z); for (let k = 0; k < 30; k++) G.step(1 / 30);
        if (i === stopAt) { const j = JV.judge(s); G.renderer.render(); return { ...out, marks: j.marks, cut: j.cut }; }
        const j = JV.judge(s);
        if (j.off) out.off.push({ i }); else { out.judged++; if (j.hidden) out.hid.push({ i, ...j }); }
        let y = P.hopTo(s.x, s.z, s.y, { walk: !prev });
        // (a missed hop: back onto the stone he left and again, as a player would — tests/jumpreach.mjs tries 4 times)
        for (let t = 0; t < 3 && Math.abs(y - s.y) > 0.3; t++) {
          out.fell++;
          if (prev) { h.pos.set(prev.x, prev.y, prev.z); h.onGround = true; h.vy = 0; G.step(0.3); const dl = Math.hypot(s.x - prev.x, s.z - prev.z), e = Math.max(0, (prev.r || 0.6) - 0.35); P.go(prev.x + ((s.x - prev.x) / dl) * e, prev.z + ((s.z - prev.z) / dl) * e, { tol: 0.12, maxT: 3 }); }
          y = P.hopTo(s.x, s.z, s.y, { walk: !prev });
        }
        if (Math.abs(y - s.y) > 0.3) { out.lost = i; break; }
      }
      return out;
    },
    // one run: stones [{x, y (top), z, r}] in the order a player crosses them
    run(stones, label, stopAt = -1) {
      const h = G.hero, cam = G.camera, V = THREE.Vector3, ray = new THREE.Raycaster();
      const chars = new Set(); for (const a of [h, ...G.npcs]) if (a?.rig?.root) chars.add(a.rig.root);
      const isChar = (o) => { for (let q = o; q; q = q.parent) if (chars.has(q)) return true; return false; };
      const vis = (o) => { for (let q = o; q; q = q.parent) if (!q.visible) return false; return true; };
      const meshes = []; G.scene.traverse((o) => { if ((o.isMesh || o.isInstancedMesh) && !o.isSprite && !o.userData.shadowProxy && !isChar(o)) { const m = Array.isArray(o.material) ? o.material[0] : o.material; if (m && !(m.transparent && m.opacity < 0.5) && m.colorWrite !== false && m.visible !== false && vis(o)) meshes.push(o); } });
      const out = { label, n: stones.length, judged: 0, hid: [], off: [] };
      for (let i = 0; i < stones.length; i++) {
        const s = stones[i];
        let fx, fz, fy;
        if (i === 0) { const nx = stones[1] ? s.x - stones[1].x : 1, nz = stones[1] ? s.z - stones[1].z : 0, L = Math.hypot(nx, nz) || 1; fx = s.x + (nx / L) * 2.5; fz = s.z + (nz / L) * 2.5; fy = G.physics.groundAt(fx, fz, s.y + 1); }
        else { fx = stones[i - 1].x; fz = stones[i - 1].z; fy = stones[i - 1].y; }
        h.pos.set(fx, fy, fz); h.angle = Math.atan2(s.x - fx, s.z - fz); h.onGround = true; h.vy = 0;
        G.camRig.snap?.(); for (let k = 0; k < 45; k++) G.step(1 / 30);
        h.pos.set(fx, fy, fz); h.onGround = true; h.vy = 0;   // (if the settle moved him, judged from his stone anyway)
        // (PROOF=1: an opaque pillar put between the lens and the galleries' third stone, as row 64's pillar stood: the
        //  check must fail there — it sees what it guards)
        if (window.__jvProof && label === 'the deep galleries' && i === 2) { const m = new THREE.Mesh(new THREE.BoxGeometry(0.8, 6, 0.8), new THREE.MeshStandardMaterial()); m.position.set((cam.position.x + s.x) / 2, (cam.position.y + s.y) / 2, (cam.position.z + s.z) / 2); G.scene.add(m); m.updateMatrixWorld(); JV.proofMesh = m; }
        if (i === stopAt) { const j = JV.judge(s); G.renderer.render(); return { ...out, marks: j.marks, cut: j.cut }; }   // (SHOTS: left in that stone's view for a picture, the points marked)
        const j = JV.judge(s);
        if (j.off) out.off.push({ i, at: [+s.x.toFixed(1), +s.z.toFixed(1)] });
        else { out.judged++; if (j.hidden) out.hid.push({ i, cut: j.cut, of: j.of, by: j.by, at: [+s.x.toFixed(1), +s.y.toFixed(1), +s.z.toFixed(1)], cam: j.cam }); }
        if (JV.proofMesh) { G.scene.remove(JV.proofMesh); JV.proofMesh = null; }
      }
      return out;
    },
  };
  window.JV.keep = {};
}, !!process.env.PROOF);
const runs = [];
// (SHOTS: right after a run, still in its area: each hidden stone's view again, rendered, pictured)
const shot = async (r) => { if (!SHOTS || !r.hid?.length) return; fs.mkdirSync(SHOTS, { recursive: true }); for (const x of r.hid.slice(0, 3)) { const m = await ev((a) => JV.run(JV.keep[a.l], a.l, a.i), { l: r.label, i: x.i }); const f = path.join(SHOTS, `${r.label.replace(/\W+/g, '-')}-${x.i}`); await page.screenshot({ path: f + '.png' }); fs.writeFileSync(f + '.json', JSON.stringify(m.marks || [])); } };

// 1. Citadel, the Whispering Cliffs: the stones risen (as after the target)
runs.push(await ev(() => { const G = game, W = G.world; G.exitRoom({ x: -66, z: -20 }, true); G.step(0.5); W.raiseStones(true); G.step(0.5);
  const st = W.stones.map((s) => ({ x: s.c.x, y: s.c.top, z: s.c.z, r: s.c.r })); JV.keep['the Whispering Cliffs'] = st; return JV.run(st, 'the Whispering Cliffs'); }));
await shot(runs.at(-1));
// 2. Zeelich, the old mill's stair-stones
runs.push(await ev(() => { const G = game, Z = G.rooms.zeelich; G.enterRoom('zeelich', Z.dock, true); G.step(0.5);
  const st = Z.millTop.stones.map((s) => ({ x: s.x, y: s.y, z: s.z, r: 0.6 })); JV.keep['Zeelich, the old mill'] = st; return JV.run(st, 'Zeelich, the old mill'); }));
await shot(runs.at(-1));
// 3. the deep installation's galleries: the three sets raised (as after the pillars)
runs.push(await ev(() => { const G = game; G.regions.ensure('c3gallery', 'load'); const id = Object.keys(G.rooms).find((k) => G.rooms[k]?.stones?.sets); if (!id) return { label: 'the galleries', none: true, hid: [], off: [], judged: 0, n: 0 };
  G.enterRoom(id, null, true); G.step(0.5); const R = G.room; for (let i = 0; i < 3; i++) R.stones.raise(i, true); G.step(0.5);
  const st = R.stones.sets.flat().map((s) => ({ x: s.c.x, y: s.top, z: s.c.z, r: s.c.r })); JV.keep['the deep galleries'] = st; return JV.run(st, 'the deep galleries'); }));
await shot(runs.at(-1));
// 4. the Hamalayi: the goats' ledges by Lhar's icefall
runs.push(await ev(() => { const G = game; G.enterRoom('hamalayi', null, true); G.step(0.5); const L = G.story.depth?.gt?.ledges;
  if (!L) return { label: 'the goats\' ledges', none: true, hid: [], off: [], judged: 0, n: 0 };
  const st = L.map((s) => ({ x: s.x, y: s.y, z: s.z, r: s.r })); JV.keep['the goats\' ledges'] = st; return JV.run(st, 'the goats\' ledges'); }));
await shot(runs.at(-1));
// 4b. the same ledges as a player climbs them (the placed views above are the camera's when he stands there at once;
// this one is the camera as it comes with him: the judged one for the ledges)
runs.push(await ev(() => { const G = game, L = G.story.depth?.gt?.ledges; if (!L) return { label: 'the goats\' ledges (by keys)', none: true, hid: [], off: [], judged: 0, n: 0 };
  const st = JV.keep['the goats\' ledges']; return JV.byInput(st, { x: L[0].x + 1.2, z: L[0].z + 2.2 }, 'the goats\' ledges'); }));
if (SHOTS && runs.at(-1).hid?.length) { fs.mkdirSync(SHOTS, { recursive: true }); for (const x of runs.at(-1).hid.slice(0, 3)) { const m = await ev((i) => { const L = game.story.depth.gt.ledges; return JV.byInput(JV.keep['the goats\' ledges'], { x: L[0].x + 1.2, z: L[0].z + 2.2 }, 'g', i); }, x.i); const f = path.join(SHOTS, `goats-bykeys-${x.i}`); await page.screenshot({ path: f + '.png' }); fs.writeFileSync(f + '.json', JSON.stringify(m.marks || [])); } }

// KNOWN: views judged hidden for a reason already decided (each with why); listed every run, not failed
const KNOWN = [
  { label: "the goats' ledges (by keys)", i: 0, why: "at the ledges' foot the camera may stand behind the icefall's rock spur, which it passes on purpose (hamalayi.js: seeThrough, REVIEW-HAMALAYI: solid to the camera it pulled in to 2 m behind him); by the way he comes, the first ledge is seen or hidden for that moment" },
];
// (the goats' ledges placed at once: the camera does not come with him there, so behind the cliff it may still stand;
//  reported, the climb by keys is the judged one)
const INFO = new Set(["the goats' ledges"]);
for (const r of runs) {
  console.log(JSON.stringify(r));
  if (INFO.has(r.label)) { console.log(`INFO ${r.label} (placed): ${r.hid.length} hidden of ${r.judged}, judged by keys below`); continue; }
  const known = r.hid.filter((x) => KNOWN.some((k) => k.label === r.label && k.i === x.i));
  for (const k of known) console.log(`KNOWN ${r.label} stone ${k.i}: ${KNOWN.find((q) => q.label === r.label && q.i === k.i).why}`);
  r.hid = r.hid.filter((x) => !known.includes(x));
  check(`${r.label}: from every stone the next one's top in the frame and not more than half hidden (${r.judged} of ${r.n} judged${r.lost != null ? `, lost at ${r.lost}` : ''})`, !r.none && r.judged > 0 && !r.hid.length && !r.off.length && r.lost == null, { hid: r.hid.slice(0, 6), off: r.off.slice(0, 6), none: r.none, fell: r.fell });
}
await browser.close();
done();
