// probe (temporary): what a throw at a warm disc in the dig does, per throw
import { launch, checker } from './lib/boot.mjs';
import { fileURLToPath } from 'node:url';
const HARNESS = fileURLToPath(new URL('./lib/player.js', import.meta.url));
const { done } = checker();
const { browser, page } = await launch({ width: 960, height: 540 });
const ev = (f, a) => page.evaluate(f, a);
const URL0 = 'http://localhost:8123/?nocine&closeup613w1=old&temple163=old' + (process.env.QUERY ? '&' + process.env.QUERY : '');
const boot = async (mode) => {
  await page.goto(URL0, { waitUntil: 'load', timeout: 180000 });
  await page.waitForFunction(() => window.game && document.querySelector('#loading').classList.contains('hidden'), null, { timeout: 480000 });
  await page.evaluate(() => { game.testFreeze = true; });
  if (mode) await page.click(`[data-act="${mode}"]`, { timeout: 180000 });
  await page.waitForFunction(() => window.game && !window.game.preparing, null, { timeout: 300000 });
  await page.addScriptTag({ path: HARNESS });
  await ev(() => { game.testFreeze = true; game.step(0.3); });
};
const talkAll = () => ev(() => { const G = game; for (let i = 0; i < 80 && G.state !== 'play'; i++) { G.input.taps.add('KeyE'); G.step(0.05); } G.step(0.3); });
await boot('new');
await talkAll();
await ev(() => { const G = game; Object.assign(G.flags, { prologueDone: true, intro: true, chapter: 1, chapterKey: 'project', c1_started: true, c1_done: true, c1_radio: true, c1_veskGone: true, c1_plan: true });
  G.hero.hasBall = true; G.story.nextChapter(); G.step(0.5); });
await talkAll();
await ev(() => { const G = game; Object.assign(G.flags, { c2_plan: true, c2_planBack: true, c2_okuOK: true, c2_cog: true, c2_cyl: true, c2_key: true, c2_broadcast: true, c2_shield: true, c2_veskDown: true });
  G.story.cur.toShell(); });
for (let i = 0; i < 40; i++) { const r = await ev(() => { const G = game; for (let k = 0; k < 40 && G.state !== 'play'; k++) { G.input.taps.add('KeyE'); G.step(0.05); } G.step(0.5); return [G.flags.chapterKey, G.room?.id, G.state, !!G.preparing]; }); if (r[0] !== 'zeelich' && r[2] === 'play' && !r[3]) break; }
console.log('ch', await ev(() => [game.flags.chapterKey, game.room?.id]));
await ev(() => { const G = game; Object.assign(G.flags, { c4_started: true, c4_pumpTask: true, c4_brosk: true, c4_sani: true, c4_gear1: true, c4_pump: true, c4_joint: true, c4_trust: true, c4_heskAsk: true, c4_rope: true, c4_ilka: true, c4_notebook: true, c4_digOpen: true, c4_digSeen: true, c4_crack: true, c4_bottom: true, dt_hail: true, dt_dark: true, dt_cut: true, dt_again: true, dt_second: true, dt_strip: true, dt_sent: true, dt_log: true });
  G.save(false); });
await boot('continue');
await talkAll();
const info = await ev(() => { const G = game, D = G.rooms.desert.dig; const h = G.hero;
  h.pos.set(D.x, G.physics.groundAt(D.x, D.z, D.bottomY + 1), D.z); h.onGround = true; G.step(0.5);
  for (let i = 0; i < 80 && G.state !== 'play'; i++) { G.input.taps.add('KeyE'); G.step(0.05); }
  return { room: G.room?.id, y: +h.pos.y.toFixed(2), bottomY: D.bottomY, tg: G.room.ballTargets.filter((t) => t.seal != null || t.cold != null).map((t) => ({ seal: t.seal, cold: t.cold, x: +t.x.toFixed(2), z: +t.z.toFixed(2), y: +t.y.toFixed(2), r: t.r })), mites: G.enemies.filter((e) => e.alive && e.present).map((e) => [e.def?.id, +Math.hypot(e.pos.x - D.x, e.pos.z - D.z).toFixed(1), +(e.pos.y - D.bottomY).toFixed(1)]) };
});
console.log(JSON.stringify(info));
const MODE = process.env.MODE || 'clean';
if (MODE === 'seq') {
  const res = await ev((ROUNDS) => {
    const G = game, D = G.rooms.desert.dig, h = G.hero, ev2 = [];
    const discs = G.room.ballTargets.filter((t) => t.seal != null || t.cold != null);
    const name = (t) => !t ? null : t.enemy ? 'enemy:' + t.enemy.def?.id : t.pos ? 'enemy:' + (t.def?.id || t.id) : t.seal != null ? 'seal' + t.seal : t.cold != null ? 'cold' + t.cold : 'other';
    let tag = 'walk', last = null;
    const la = G.ball.launch; G.ball.launch = function (hh, b, m, o) { last = { tag, tgt: name(o?.target), at: [+(hh.pos.x - D.x).toFixed(2), +(hh.pos.z - D.z).toFixed(2)], ang: +hh.angle.toFixed(2), path: [] }; return la.apply(this, arguments); };
    const st = G.step.bind(G); G.step = (dt) => { st(dt); const b = G.ball; if (last && b.state === 'fly' && last.path.length < 60) last.path.push([+(b.pos.x - D.x).toFixed(2), +(b.pos.y - D.bottomY).toFixed(2), +(b.pos.z - D.z).toFixed(2)]); };
    const C = G.story.cur, ch = C.coldHit.bind(C), os = C.openSeal.bind(C);
    C.coldHit = (tg) => { ev2.push({ ev: 'COLD' + tg.cold, ...last, mites: G.enemies.filter((e) => e.alive && e.present && e.kind === 'mite').map((e) => [+(e.pos.x - D.x).toFixed(1), +(e.pos.z - D.z).toFixed(1), e.state]) }); return ch(tg); };
    C.openSeal = (i, q) => { if (!q) ev2.push({ ev: 'seal' + i, tag: last?.tag, tgt: last?.tgt }); return os(i, q); };
    const throwAt = (sel) => {
      const tg = G.room.ballTargets.find((t) => t[sel[0]] === sel[1]);
      const key = () => JSON.stringify([G.flags.c4_seal0, G.flags.c4_seal1, G.flags.c4_seal2, G.flags.c4_coldHits]);
      const dx = D.x - tg.x, dz = D.z - tg.z, d = Math.hypot(dx, dz);
      for (let k = 0; k < 4; k++) {
        const sp = [0, 0.3, -0.3, 0.6][k], r = 2.6 + (k % 2) * 0.6, ca = Math.cos(sp), sa = Math.sin(sp);
        const ux = (dx * ca - dz * sa) / d, uz = (dx * sa + dz * ca) / d;
        tag = 'walk' + sel[1]; P.go(tg.x + ux * r, tg.z + uz * r, { tol: 0.35, maxT: 40 }); P.settle();
        const f0 = key();
        for (let w = 0; w < 120 && G.ball.state !== 'idle'; w++) G.step(1 / 30);
        if (G.hero.behaviour !== 'normal') P.tap('F1');
        tag = 'throw' + sel.join('') + 'k' + k; P.throwAt(tg.x, tg.z); P.settle();
        if (key() !== f0) return { k, r: 'hit' };
      }
      return { r: 'missed' };
    };
    const rounds = [];
    for (let n = 0; n < ROUNDS; n++) {
      for (const t of discs) t.done = false; for (const i of [0, 1, 2]) { G.flags['c4_seal' + i] = false; C.openSeal && 0; } G.flags.c4_coldHits = 0;
      tag = 'home'; P.go(D.x, D.z, { tol: 1.0, maxT: 60 }); P.settle();
      const a = throwAt(['seal', 0]), b = throwAt(['seal', 1]);
      rounds.push([a.r + (a.k ?? ''), b.r + (b.k ?? ''), G.flags.c4_seal0, G.flags.c4_seal1, G.flags.c4_coldHits || 0, h.hp, G.enemies.filter((e) => e.alive && e.present && e.kind === 'mite').length]);
      if (h.dead) break;
    }
    G.ball.launch = la; G.step = st; C.coldHit = ch; C.openSeal = os;
    return { rounds, cold: ev2.filter((e) => e.ev.startsWith('COLD')), seals: ev2.filter((e) => !e.ev.startsWith('COLD')).map((e) => e.ev + '<' + e.tag + '/' + e.tgt).join(' '), trace: P.trace.filter((l) => /fight|threat/.test(l)).slice(-30) };
  }, +(process.env.ROUNDS || 6));
  console.log(JSON.stringify(res.rounds)); console.log(res.seals);
  for (const c of res.cold) console.log(JSON.stringify(c));
  for (const l of res.trace) console.log(l.slice(0, 400));
} else {
// per throw: where from, the launch's target, the ball's path's nearest approach to each disc, what got struck
const res = await ev(() => {
  const G = game, D = G.rooms.desert.dig, h = G.hero, out = [];
  const discs = G.room.ballTargets.filter((t) => t.seal != null || t.cold != null);
  const name = (t) => !t ? null : t.enemy ? 'enemy:' + t.enemy.def?.id : t.pos ? 'enemy:' + t.def?.id : t.seal != null ? 'seal' + t.seal : t.cold != null ? 'cold' + t.cold : 'other';
  const la = G.ball.launch; let lt = null; G.ball.launch = function (hh, b, m, o) { lt = name(o?.target); return la.apply(this, arguments); };
  const struck = []; const oh = G.story.cur.ballHit;
  for (const sel of [['seal', 0], ['seal', 1], ['seal', 2]]) {
    const tg = discs.find((t) => t[sel[0]] === sel[1]);
    const dx = D.x - tg.x, dz = D.z - tg.z, d = Math.hypot(dx, dz);
    for (let k = 0; k < 8; k++) {
      // reset discs
      for (const t of discs) t.done = false; for (const i of [0, 1, 2]) G.flags['c4_seal' + i] = false; G.flags.c4_coldHits = 0;
      const sp = [0, 0.3, -0.3, 0.6, -0.6, 0.15, -0.15, 0.45][k], r = [2.6, 3.2, 2.6, 3.2, 2.6, 2.0, 3.0, 2.4][k], ca = Math.cos(sp), sa = Math.sin(sp);
      const ux = (dx * ca - dz * sa) / d, uz = (dx * sa + dz * ca) / d;
      P.go(tg.x + ux * r, tg.z + uz * r, { tol: 0.35, maxT: 40 }); P.settle();
      for (let w = 0; w < 120 && G.ball.state !== 'idle'; w++) G.step(1 / 30);
      if (h.behaviour !== 'normal') P.tap('F1');
      P.face(tg.x, tg.z);
      const aimed = name(G.targeting.throwTarget({ x: Math.sin(h.angle), z: Math.cos(h.angle) }));
      lt = null;
      const before = JSON.stringify([G.flags.c4_seal0, G.flags.c4_seal1, G.flags.c4_seal2, G.flags.c4_coldHits]);
      const near = discs.map(() => 9); let bounces = 0, path = [];
      P.tap('KeyF', 0.05);
      for (let s = 0; s < 48; s++) { G.step(1 / 30); const b = G.ball; if (b.state === 'fly') { path.push([+(b.pos.x - D.x).toFixed(2), +(b.pos.y - D.bottomY).toFixed(2), +(b.pos.z - D.z).toFixed(2)]); discs.forEach((t, i) => { near[i] = Math.min(near[i], Math.hypot(b.pos.x - t.x, b.pos.y - t.y, b.pos.z - t.z)); }); } }
      P.settle();
      const after = [G.flags.c4_seal0, G.flags.c4_seal1, G.flags.c4_seal2, G.flags.c4_coldHits];
      const hitName = after[3] ? 'COLD' : after.slice(0, 3).some(Boolean) ? 'seal' + after.slice(0, 3).findIndex(Boolean) : 'miss';
      out.push({ want: sel.join(''), k, sp, r, at: [+(h.pos.x - D.x).toFixed(2), +(h.pos.z - D.z).toFixed(2)], aimed, launch: lt, hit: hitName, near: discs.map((t, i) => name(t) + ':' + near[i].toFixed(2)).join(' '), path: hitName === 'seal' + sel[1] ? undefined : path.filter((_, i) => i % 2 === 0) });
    }
  }
  G.ball.launch = la;
  return out;
});
for (const r of res) console.log(JSON.stringify(r));
}
await browser.close();
done();
