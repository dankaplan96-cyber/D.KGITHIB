// Prologue, at the well's bottom (WELL-71, story/well71.js): the bucket followed under the arch at low water, the wash
// room's wheel (the gate turned, the bucket knocked free), the bridge, the strainer tick pinned at the grate by the current
// and its clasp opened, the recess: the ball pulled to the wall, Sendell → chapter 2. (The same route as tests/well-71.mjs,
// which checks each step; here only what the campaign chain needs.)
const W = () => game.story.chapters[0].well;
const at = (x, z) => { const c = game.rooms.well.center; return { x: c.x + x, z: c.z + z }; };
const until = (cond, maxT) => { let t = 0; while (t < maxT && !cond()) { if (game.state === 'dialog') { P.tap('KeyE', 0.1); t += 0.12; continue; } game.step(0.1); t += 0.1; } return t; };
const viaArch = (x, z) => { until(() => !W().parts.archCol.enabled && W().pump().ph === 'pull', 40); const a = at(x, z); const r = P.go(a.x, a.z, { tol: 0.6, maxT: 20 }); P.settle(); return r.r; };
export const steps = [
  ['continue in the cave', () => { P.settle(); return { room: game.room?.id, fail: game.room?.id === 'well' ? null : 'not in the well' }; }],
  ['under the arch at low water', () => {
    for (let k = 0; k < 3 && game.hero.pos.x - game.rooms.well.center.x < -14.4; k++) viaArch(-13.2, -4.0);
    const x = game.hero.pos.x - game.rooms.well.center.x;
    return { x: +x.toFixed(2), fail: x > -14.5 ? null : 'still by the ladder' };
  }],
  ['the gate and the bucket: the bridge', () => {
    const G = game, s = at(-6.6, -3.55);
    if (!G.flags.w71_gate) P.use(s.x, s.z, { near: 0.9, kind: 'w71_gate' });
    until(() => G.flags.w71_seen, 30);
    const tg = W().tBucket, p = at(-8.75, -2.4);
    for (let k = 0; k < 6 && !G.flags.w71_bucket; k++) { P.go(p.x, p.z, { tol: 0.4, maxT: 15 }); P.face(tg.x, tg.z); until(() => G.ball.state === 'idle', 4); P.tap('KeyF', 0.05); until(() => G.flags.w71_bucket || G.ball.state === 'idle', 4); }
    until(() => G.flags.w71_bridge, 15);
    return { gate: !!G.flags.w71_gate, bucket: !!G.flags.w71_bucket, bridge: !!G.flags.w71_bridge, fail: G.flags.w71_bridge ? null : 'bridge' };
  }],
  ['the strainer tick: lured into the current, the clasp opened', () => {
    const G = game, B = W().boss, h = G.hero, l = at(-0.6, -3.85), patch = at(6.6, 3.4);
    P.go(l.x, l.z, { tol: 0.5, maxT: 30 }); P.settle();
    for (let i = 0; i < 1500 && !G.flags.w71_boss; i++) {
      if (G.state === 'dialog') { P.tap('KeyE', 0.1); continue; }
      if (B.state === 'pinned') { const c = W().tClasp; until(() => G.ball.state === 'idle', 4); P.face(c.x, c.z); P.tap('KeyF', 0.05); until(() => B.state !== 'pinned' || G.ball.state === 'idle', 4); continue; }
      const pm = W().pump(), go = pm.ph === 'knock' || pm.ph === 'pull' || (pm.ph === 'low' && pm.u < 5);
      if (Math.hypot(h.pos.x - patch.x, h.pos.z - patch.z) > 0.8 && go && G.state === 'play' && !(h.actT > 0)) P.go(patch.x, patch.z, { tol: 0.6, maxT: 3, run: true, stopWhen: () => B.state === 'pinned' });
      else if (B.state === 'freed' || B.state === 'leave') until(() => G.flags.w71_boss, 20);
      else G.step(0.1);
    }
    return { boss: !!G.flags.w71_boss, hp: h.hp, retries: W().retries || 0, fail: G.flags.w71_boss ? null : 'tick' };
  }],
  ['the recess: the ball pulled to the wall, Sendell', () => {
    const p = at(7.4, -4.6); P.go(p.x, p.z, { tol: 0.6, maxT: 20 }); P.settle();
    until(() => game.flags.w71_lean, 30); P.settle();
    const R = game.rooms.well; P.face(R.vein.x, R.vein.z); P.tap('KeyF', 0.05);
    P.settle(200); P.settle(60);
    return { done: game.flags.prologueDone, chapter: game.flags.chapterKey, fail: game.flags.chapterKey === 'project' ? null : 'no chapter 2' };
  }],
];
