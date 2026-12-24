// QUEENVIEW-2412 (row 491; the measure's finding: in the hive's rooms the mats and the carpet hung in the air where the pad
// under them was cut away, and the arena's gate stood before him on the well's floor): the room's own cut-away
// (src/game/mosqin.js) takes them along. By the game's own movement (the harness holds the arrow keys), twice: today's build
// and ?queenview=old. The rule is the shader's, on the CPU (mqCut), at the pieces' own corners.
//   1  the switch: the mats, the carpet and the gate cut as the pads are; with ?queenview=old none of them
//   2  walked under and along them, each frame: never a mat or a piece of carpet drawn over a pad that is cut, or cut over one
//      that is drawn (old: it happens); and none that goes and comes back within 0.3 s (a flicker)
//   3  the gate: from its own level, before it and along the walk to it, whole; by the keys he doesn't get through it. From the
//      well's floor under it a hole of his size: at most 40 % of it gone at any step, and while he goes from the floor up to
//      its level never more than 8 % of it changes in one frame
// SERVE=1 node tests/queenview2412.mjs
import { launch, open, menu, checker } from './lib/boot.mjs';
const { check, done } = checker({ info: 'always' });

async function run(query) {
  const { browser, page } = await launch({ width: 640, height: 360 });
  await open(page, '?nocine' + query); await menu(page, 'new');
  const out = await page.evaluate(async () => {
    const MI = await import(location.origin + '/src/game/mosqin.js'), A = await import(location.origin + '/src/game/mosqinart.js'), { MAT } = await import(location.origin + '/src/game/props.js'), T = await import(location.origin + '/vendor/three/build/three.module.min.js');
    P.settle(); const G = game, h = G.hero, ci = G.story.chapters.findIndex((c) => c.key === 'steam'), L = 0.434;
    Object.assign(G.flags, { prologueDone: true, intro: true, chapter: ci, chapterKey: 'steam' }); h.hasBall = true; G.story.refreshCast?.(); P.settle();
    G.regions.ensure('mq_queen', 'test'); G.enterRoom('mq_queen', null, true, true); P.settle(); G.story.refreshCast?.(); G.step(0.5); P.settle();
    const R = G.room, Q = MI.MQ.mq_queen, O = R.center, out = { on: MI.QUEENVIEW ?? false, legs: {} };
    // the corners of what lies on the pads and of the gate, in the world
    const lay = [], gate = [], seen = new Set(), v = new T.Vector3(), maps = [A.matTex(), MAT.cloth('#9a1e22', '#c8402a').map], gx = Q.gate.x, gz = Q.gate.z; let pad = null;
    R.group.updateMatrixWorld(true);
    R.group.traverse((o) => {
      if (!o.isMesh || o.userData.drawBatch || !o.geometry?.attributes?.position || Array.isArray(o.material)) return; const m = o.material, pos = o.geometry.attributes.position, onPad = maps.includes(m.map);
      if (!pad && m.userData?.noBatch && !m.userData.mqHow?.x && !m.userData.mqHow?.y) pad = m;
      for (let i = 0; i < pos.count; i++) { v.fromBufferAttribute(pos, i).applyMatrix4(o.matrixWorld); const key = o.id + ':' + v.toArray().map((q) => q.toFixed(2)).join(); if (seen.has(key)) continue;
        const top = Math.round(v.y / L) * L;
        if (onPad && v.y - top > -0.008 && v.y - top < 0.035) { seen.add(key); lay.push({ m, p: v.clone(), pad: { x: v.x, y: top, z: v.z } }); }
        else if (!onPad && Math.abs(v.x - gx) < 0.5 && Math.abs(v.z - gz) < 2.5 && v.y > Q.gate.y + 0.02 && v.y < Q.gate.y + 3.4) { seen.add(key); gate.push({ m, p: v.clone() }); } }
    });
    // (on the very edge of the hole, 5 cm either way, a piece and its pad may differ: that is its rim, nothing hangs)
    const rim = (q) => [[0.05, 0, 0], [-0.05, 0, 0], [0, 0.05, 0], [0, -0.05, 0], [0, 0, 0.05], [0, 0, -0.05]].some(([a, b, c]) => MI.mqCut(R, { x: q.pad.x + a, y: q.pad.y + b, z: q.pad.z + c }, pad) !== MI.mqCut(R, q.pad, pad));
    const isCut = (q) => !!q.m.userData?.noBatch && MI.mqCut(R, q.p, q.m);
    const iron = MAT.iron().map, bars = gate.filter((q) => q.m.map === iron);
    out.n = [lay.length, gate.length]; out.cuts = [lay.filter((q) => q.m.userData?.noBatch).length, gate.filter((q) => q.m.userData?.noBatch).length];
    // each frame of the walks: the pieces against their pads, the changes, the gate
    let st = null; const fresh = () => ({ frames: 0, apart: 0, worst: 0, bars: 0, flips: 0, flicker: 0, gateMax: 0, gateJump: 0, last: null });
    const was = lay.map(() => null), at = lay.map(() => -9); let t = 0;
    R.updaters.push((dt) => { if (!st || !(dt > 0)) return; t += dt; st.frames++; let n = 0;
      lay.forEach((q, i) => { const c = isCut(q); if (c !== MI.mqCut(R, q.pad, pad) && !rim(q)) n++; if (was[i] !== null && c !== was[i]) { st.flips++; if (t - at[i] < 0.3) st.flicker++; at[i] = t; } was[i] = c; });
      if (n) st.apart++; st.worst = Math.max(st.worst, n); const g = gate.filter(isCut).length / gate.length; st.bars = Math.max(st.bars, bars.filter(isCut).length / bars.length); st.gateMax = Math.max(st.gateMax, g); if (st.last != null) st.gateJump = Math.max(st.gateJump, Math.abs(g - st.last)); st.last = g; });
    const put = (x, z, y) => { h.pos.set(x, y + 0.02, z); h.vy = 0; h.onGround = true; G.doorCool = 99; G.lastSafe = { x, z, y }; G.camRig.snap(); G.step(0.3); was.fill(null); };
    const walk = (name, from, pts) => { put(O.x + from[0], O.z + from[1], from[2] ?? 0); st = out.legs[name] = fresh(); st.r = pts.map(([x, z]) => P.go(O.x + x, O.z + z, { tol: 0.5, maxT: 25, fight: false, stopOnTrans: false }).r); st.end = [+(h.pos.x - O.x).toFixed(1), +h.pos.y.toFixed(2), +(h.pos.z - O.z).toFixed(1)]; delete st.last; st = null; };
    walk('under the mat', [-9.9, -14.6], [[-9.9, -11], [-9.3, -8], [-9.9, -11.6], [-9.9, -14.6]]);
    walk('under the steps', [-3.9, -5.0], [[-3.6, -2.4], [-2.7, -0.8], [-3.6, -3.0], [-3.9, -5.0]]);
    walk('under the gate', [12.3, -16.4], [[12.9, -14], [13.5, -12.2], [14.1, -15.5], [12.3, -16.4]]);
    const n = Q.spots.nest, a = Q.spots.mq_astrid, w = Q.spots.arena;
    walk('up the carpet', [n.x - O.x, n.z - O.z, n.y], [[a.x - O.x, a.z - O.z + 2.2]]);
    walk('to the gate', [a.x - O.x, a.z - O.z + 2.2, a.y], [[w.x - O.x, w.z - O.z]]);
    // up from the floor to its level before the lens: his height alone (ISO: no flight leads up there; the rule is what is looked at)
    { put(O.x + 13.5, O.z - 13.4, 0); let last = null, jump = 0; const c = R.mqCut.uMqC.value.clone(); for (let y = 0; y <= Q.gate.y + 0.001; y += 0.05) { R.mqCut.uMqH.value.set(O.x + 13.5, y, O.z - 13.4, 1); R.mqCut.uMqC.value.set(c.x, c.y + y, c.z); const g = gate.filter(isCut).length / gate.length; if (last != null) jump = Math.max(jump, Math.abs(g - last)); last = g; } out.rise = { jump: +jump.toFixed(3), end: last }; }
    // before the gate, the keys held against it
    put(w.x, w.z, w.y); P.face(gx, gz); P.holdFor(['ArrowUp'], 3); out.push = { room: G.room.id, short: +(gx - h.pos.x).toFixed(2), y: +h.pos.y.toFixed(2), whole: !gate.some(isCut) };
    return out;
  });
  await browser.close();
  return out;
}
const now = await run(''), old = await run('&queenview=old'), legs = (o) => Object.fromEntries(Object.entries(o.legs).map(([k, s]) => [k, { r: s.r.join(), end: s.end, frames: s.frames, apart: s.apart, worst: s.worst, flips: s.flips, flicker: s.flicker, gate: +s.gateMax.toFixed(2), bars: +s.bars.toFixed(2), jump: +s.gateJump.toFixed(3) }])), N = Object.values(now.legs), W = Object.values(old.legs);
console.log('NOW ' + JSON.stringify(legs(now))); console.log('OLD ' + JSON.stringify(legs(old)));
check('the switch: the mats, the carpet and the gate are cut as the pads are; with ?queenview=old none of them', now.on && !old.on && now.n[0] > 50 && now.n[1] > 50 && now.cuts[0] === now.n[0] && now.cuts[1] === now.n[1] && old.cuts[0] === 0 && old.cuts[1] === 0, { now: [now.n, now.cuts], old: [old.n, old.cuts] });
check('every walk by the keys arrives', [...N, ...W].every((s) => s.r.every((r) => r === 'arrived')), [...N, ...W].map((s) => s.r.join()));
check('no frame with a mat or the carpet drawn over a pad that is cut, or cut over one that is drawn (old: there are such)', N.every((s) => s.apart === 0) && W.some((s) => s.apart > 0), { now: N.map((s) => [s.apart, s.frames]), old: W.map((s) => [s.apart, s.frames]) });
check('no piece of them goes and comes back within 0.3 s', N.every((s) => s.flicker === 0), N.map((s) => [s.flicker, s.flips]));
check('the gate whole from its own level, on the walk to it and before it, and by the keys he does not get through it', now.legs['to the gate'].gateMax === 0 && now.push.whole && now.push.room === 'mq_queen' && now.push.short > 0.2, now.push);
check('from the well\'s floor under it at most 40 % of the gate is gone, and it opens and closes without a jump', now.legs['under the gate'].gateMax > 0 && now.legs['under the gate'].gateMax <= 0.4 && Math.max(now.legs['under the gate'].gateJump, now.rise.jump) <= 0.08 && now.rise.end === 0, { under: [now.legs['under the gate'].gateMax, now.legs['under the gate'].gateJump], rise: now.rise });
done();
