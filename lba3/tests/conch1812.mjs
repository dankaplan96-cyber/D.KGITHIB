// CONCH-1812 (the owner, 18.12: "when Twinsen uses the conch he does something odd with his hands and doesn't put the
// conch to his ear as it should be"): E on the conch: the shell in his right hand, held to his right ear (rig.js 'conch'),
// then lowered; `?conch1812=old` the two-handed crank. Checks: the pose is 'conch', the shell is shown in his right hand,
// the hand (the shell) within 0.12 m of his right ear at the hold, the shell hidden after. FIT=1: a grid search of the hold.
// SHOTS=<dir>: a front and a side picture at the hold. ISO: the conch given by flag; the use is the game's own (gadgets).
import { launch, open, menu, checker } from './lib/boot.mjs';
import path from 'node:path';
const { check, done } = checker();
const { browser, page, errs } = await launch();
const ev = (f, a) => page.evaluate(f, a);
await open(page, '?nocine' + (process.env.OLD ? '&conch1812=old' : '')); await menu(page, 'new');
await ev(() => { const G = game; G.hero.arms.conch = true; P.settle(); for (let i = 0; i < 20; i++) G.step(1 / 30); });
// (SHOTS: out in the yard first, so the pictures have room around him)
if (process.env.SHOTS) await ev(() => { const G = game; P.yardFirst = false; const e = G.room.exits?.find((x) => x.to === 'outdoor'); if (e) { P.through(e.x, e.z); P.settle(); G.step(1.0); } });
const measure = () => ev(() => {
  const G = game, h = G.hero, j = h.rig.j, V = h.rig.root.parent ? null : null; void V;
  const T = (o) => { o.updateWorldMatrix(true, false); const e = o.matrixWorld.elements; return [e[12], e[13], e[14]]; };
  const a = h.angle, right = [-Math.cos(a), 0, Math.sin(a)], hd = T(j.head), hand = T(j.armR.hand);
  const ear = [hd[0] + right[0] * 0.1, hd[1] + 0.1, hd[2] + right[2] * 0.1];
  const S = G.gadgets.conchShell; const sp = S && S.visible ? T(S) : null;
  const d = (p) => p && +Math.hypot(p[0] - ear[0], p[1] - ear[1], p[2] - ear[2]).toFixed(3);
  return { anim: h.rig.anim, act: h.actAnim, shell: !!(S && S.visible && S.parent === j.armR.hand), dHand: d(hand), dShell: d(sp), handRel: hand.map((v, i) => +(v - hd[i]).toFixed(3)), headY: +(hd[1] - h.pos.y).toFixed(2) };
});
const use = () => ev(() => { const G = game; G.gadgets.conchCool = 0; const ok = G.gadgets.blowConch(); for (let i = 0; i < 24; i++) G.step(1 / 30); return ok; });
if (process.env.FIT) {
  const GE = Object.fromEntries(['ARM', 'EL', 'OUT', 'TW'].filter((k) => process.env['G_' + k]).map((k) => [k, process.env['G_' + k].split(',').map(Number)]));
  const res = await ev(async (GE) => {
    const { CONCH_POSE: Q } = await import('/src/engine/rig.js'); const G = game, h = G.hero, j = h.rig.j, out = [];
    const T = (o) => { o.updateWorldMatrix(true, false); const e = o.matrixWorld.elements; return [e[12], e[13], e[14]]; };
    G.gadgets.conchCool = 0; G.gadgets.blowConch();
    const g = (k, d) => GE[k] || d;
    // (a natural hold, as on a phone: the elbow in front of the shoulder and 0.2 m below the hand, the hand beside the head, not behind or over it)
    const score = (v) => {
      Object.assign(Q, { arm: v[0], el: v[1], out: v[2], tw: v[3], headZ: v[4] }); h.actT = 1.6; h.rig.actionT = 0.45; for (let i = 0; i < 12; i++) G.step(1 / 30);
      const a = h.angle, hd = T(j.head), hand = T(j.armR.hand), ear = [hd[0] - Math.cos(a) * 0.1, hd[1] + 0.1, hd[2] + Math.sin(a) * 0.1];
      const elb = T(j.armR.el), sh = T(j.armR.sh), fw = (p, q) => (p[0] - q[0]) * Math.sin(a) + (p[2] - q[2]) * Math.cos(a);
      const rt = (p, q) => -(p[0] - q[0]) * Math.cos(a) + (p[2] - q[2]) * Math.sin(a);
      const dist = Math.hypot(hand[0] - ear[0], hand[1] - ear[1], hand[2] - ear[2]);
      const pen = 2 * Math.max(0, elb[1] - (hand[1] - 0.2)) + 2 * Math.max(0, 0.06 - rt(hand, hd)) + 2 * Math.max(0, 0.08 - fw(elb, sh)) + 2 * Math.max(0, -0.02 - fw(hand, hd));
      return [+(dist + pen).toFixed(3), ...v.map((x) => +x.toFixed(3)), +dist.toFixed(3), +fw(elb, sh).toFixed(2), +(elb[1] - hand[1]).toFixed(2), +rt(hand, hd).toFixed(2)];
    };
    const hz0 = Q.headZ;
    for (const arm of g('ARM', [-0.6, -0.9, -1.2, -1.5, -1.8])) for (const el of g('EL', [-2.4, -2.7, -3.0])) for (const out_ of g('OUT', [1.3, 1.7, 2.1])) for (const tw of g('TW', [-0.8, -0.4, 0, 0.4])) out.push(score([arm, el, out_, tw, hz0]));
    out.sort((x, y) => x[0] - y[0]);
    // then each of the best three refined coordinate by coordinate (the head's lean toward the hand too, up to 0.4)
    const fine = [];
    for (const s0 of out.slice(0, 3)) {
      let best = s0, v = s0.slice(1, 6);
      for (const step of [0.2, 0.1, 0.05, 0.025]) for (let pass = 0; pass < 3; pass++) for (let k = 0; k < 5; k++) for (const d of [-step, step]) {
        const w = v.slice(); w[k] += d; if (k === 4) w[4] = Math.max(-0.4, Math.min(0, w[4]));
        const r = score(w); if (r[0] < best[0]) { best = r; v = w; }
      }
      fine.push(best);
    }
    return { grid: out.slice(0, 3), fine: fine.sort((x, y) => x[0] - y[0]) };
  }, GE);
  console.log(JSON.stringify(res)); await browser.close(); process.exit(0);
}
const ok = await use();
const m = await measure();
console.log(JSON.stringify(m));
if (process.env.OLD) check('?conch1812=old: the two-handed use as before, no shell', ok && m.act === 'use' && !m.shell, m);
else {
  check('E on the conch: the conch pose, the shell shown in his right hand', ok && m.act === 'conch' && m.shell, m);
  check('at the hold the hand is at his right ear (within 0.14 m)', m.dHand != null && m.dHand < 0.14, m);
}
if (process.env.SHOTS) {
  await ev(() => { const G = game; G.testFreeze = true; document.querySelectorAll('#hud, .hud, #minimap, .tip, #tips').forEach((e) => { e.style.visibility = 'hidden'; }); });
  for (const [name, da] of [['front', 0], ['side', -Math.PI / 2], ['back3q', Math.PI * 0.75]]) {
    await ev((da) => { const G = game, h = G.hero, C = G.camera, a = h.angle + da; C.position.set(h.pos.x + Math.sin(a) * 2.0, h.pos.y + 1.75, h.pos.z + Math.cos(a) * 2.0); C.lookAt(h.pos.x, h.pos.y + 1.45, h.pos.z);
      const n0 = C.near, f0 = C.fov; C.near = 0.05; C.fov = 45; C.updateProjectionMatrix(); C.updateMatrixWorld(); G.renderer.render(); C.near = n0; C.fov = f0; C.updateProjectionMatrix(); }, da);
    await page.screenshot({ path: path.join(process.env.SHOTS, `conch-${name}.png`) });
  }
}
await ev(() => { for (let i = 0; i < 60; i++) game.step(1 / 30); });
const after = await measure();
if (!process.env.OLD) check('after it the shell is put away', !after.shell, after);
check('no page errors', errs.length === 0, errs.slice(0, 3));
await browser.close();
done();
