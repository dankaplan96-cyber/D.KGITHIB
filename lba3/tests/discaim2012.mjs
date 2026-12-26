// DISCAIM-2012 (docs/lba-maturity/DISCAIM-2012.md, src/game/discaim2012.js): in chapter 4's dig, a throw the game aims
// at a warm disc is answered by that disc, not by a cold one it passes or is bent onto on the way.
// The chapter is reached as tests/chapter4.mjs's jump does (ISO: flags to the dig's floor, the mites set aside so no
// fight throws get in the way). Then each throw is played by INPUT: walk to a spot on the floor, turn to the disc, tap F.
// The spots: the floor's sides and its far side, where the old build had the ball strike a cold disc (a grid of 288
// throws, the probe in the doc), and the three spots in front of the warm discs that tests/chapter4.mjs uses (controls).
// Run with the switch on (the default) and off (?discaim2012=old: the fault must show there), on the old ring of discs
// (?spellsunique=old); and on SPELLS-UNIQUE-2112's fan round the last ramp's foot, the switch on. Also checked both ways: a
// throw aimed at a cold disc still thuds and shuts the open ones. ISO: a ball thrown at a mite that reaches a cold disc.
// GAME_URL (default localhost:8123), SERVE=1 as every suite.
import { launch, checker } from './lib/boot.mjs';
import { fileURLToPath } from 'node:url';
const HARNESS = fileURLToPath(new URL('./lib/player.js', import.meta.url));
const { check, done } = checker();
const { browser, page } = await launch({ width: 960, height: 540 });
const ev = (f, a) => page.evaluate(f, a);
const log = (...a) => console.log(...a);
const BASE = (process.env.GAME_URL || 'http://localhost:8123/') + '?nocine&closeup613w1=old&temple163=old';
const boot = async (query, mode) => {
  await page.goto(BASE + query, { waitUntil: 'load', timeout: 180000 });
  await page.waitForFunction(() => window.game && document.querySelector('#loading').classList.contains('hidden'), null, { timeout: 480000 });
  await ev(() => { game.testFreeze = true; });
  if (mode) await page.click(`[data-act="${mode}"]`, { timeout: 180000 });
  await page.waitForFunction(() => window.game && !window.game.preparing, null, { timeout: 300000 });
  await page.addScriptTag({ path: HARNESS });
  await ev(() => { game.testFreeze = true; game.step(0.3); });
};
const talkAll = () => ev(() => { const G = game; for (let i = 0; i < 80 && G.state !== 'play'; i++) { G.input.taps.add('KeyE'); G.step(0.05); } G.step(0.3); });

// ---- ISO: a save at the dig's floor (chapter 4, the gate open, the discs seen), as tests/chapter4.mjs's jump
await boot('', 'new');
await talkAll();
await ev(() => { const G = game; Object.assign(G.flags, { prologueDone: true, intro: true, chapter: 1, chapterKey: 'project', c1_started: true, c1_done: true, c1_radio: true, c1_veskGone: true, c1_plan: true });
  G.hero.hasBall = true; G.story.nextChapter(); G.step(0.5); });
await talkAll();
await ev(() => { const G = game; Object.assign(G.flags, { c2_plan: true, c2_planBack: true, c2_okuOK: true, c2_cog: true, c2_cyl: true, c2_key: true, c2_broadcast: true, c2_shield: true, c2_veskDown: true });
  G.story.cur.toShell(); });
for (let i = 0; i < 40; i++) { const r = await ev(() => { const G = game; for (let k = 0; k < 40 && G.state !== 'play'; k++) { G.input.taps.add('KeyE'); G.step(0.05); } G.step(0.5); return [G.flags.chapterKey, G.state, !!G.preparing]; }); if (r[0] !== 'zeelich' && r[1] === 'play' && !r[2]) break; }
await ev(() => { const G = game; Object.assign(G.flags, { c4_started: true, c4_pumpTask: true, c4_brosk: true, c4_sani: true, c4_gear1: true, c4_pump: true, c4_joint: true, c4_trust: true, c4_heskAsk: true, c4_rope: true, c4_ilka: true, c4_notebook: true, c4_digOpen: true, c4_digSeen: true, c4_crack: true, c4_bottom: true, dt_hail: true, dt_dark: true, dt_cut: true, dt_again: true, dt_second: true, dt_strip: true, dt_sent: true, dt_log: true });
  G.save(false); });

// (relative to the dig's middle; the discs stand round it at 3.6 m: seal0 (-3.5,-0.8), cold0 (-2.4,-2.7), seal1 (-0.4,-3.6),
//  cold1 (1.8,-3.2), seal2 (3.3,-1.5))
const PASSBY = [[-1, -3, 0], [2, -2, 1], [1, -3, 2], [-5, 2, 2], [5, 0, 0], [-4, 4, 1], [5, 3, 1]];
const leg = async (query, spots) => {
  await boot(query, 'continue');
  await talkAll();
  return ev((PASSBY) => {
    const G = game, D = G.rooms.desert.dig, h = G.hero, C = G.story.cur;
    // (ISO: down on the floor, the mites set aside: a fight throw would muddle which throw struck what)
    h.pos.set(D.x, G.physics.groundAt(D.x, D.z, D.bottomY + 1), D.z); h.onGround = true; G.step(0.5); P.settle();
    const mites = G.enemies.filter((e) => e.alive && e.present);
    for (const e of mites) e.present = false;
    const discs = G.room.ballTargets.filter((t) => t.seal != null || t.cold != null);
    const name = (t) => !t ? null : t.pos ? 'enemy' : t.seal != null ? 'seal' + t.seal : t.cold != null ? 'cold' + t.cold : 'other';
    let evs = [];
    const ch = C.coldHit.bind(C), os = C.openSeal.bind(C);
    C.coldHit = (tg) => { evs.push('cold' + tg.cold); return ch(tg); };
    C.openSeal = (i, q) => { if (!q) evs.push('seal' + i); return os(i, q); };
    const reset = () => { for (const t of discs) t.done = false; for (const i of [0, 1, 2]) G.flags['c4_seal' + i] = false; D.seals.forEach((s) => s.setOn(false)); };
    // walk to (x, z) off the middle, turn to the disc, tap F; what the game aimed it at and what answered
    const throwFrom = (x, z, tg, { fresh = true } = {}) => {
      if (fresh) reset();
      for (let w = 0; w < 150 && G.ball.state !== 'idle'; w++) G.step(1 / 30);
      let r = P.go(D.x + x, D.z + z, { tol: 0.3, maxT: 30, fight: false }); P.settle();
      if (Math.hypot(h.pos.x - D.x - x, h.pos.z - D.z - z) > 0.5) { r = P.go(D.x + x, D.z + z, { tol: 0.3, maxT: 30, fight: false }); P.settle(); }
      const at = [+(h.pos.x - D.x).toFixed(2), +(h.pos.z - D.z).toFixed(2)];
      if (Math.hypot(at[0] - x, at[1] - z) > 0.5) return { at, r: 'not there: ' + r.r };
      h.mp = Math.max(h.mp, 2);
      P.face(tg.x, tg.z); G.step(1 / 30); P.face(tg.x, tg.z);
      evs = [];
      G.ball.aimT = undefined;   // (the last throw's record cleared: set again at the launch)
      P.tap('KeyF', 0.05);
      for (let s = 0; s < 120 && !(G.ball.state === 'idle' && s > 10); s++) G.step(1 / 30);
      const launched = G.ball.aimT === undefined ? 'no throw' : name(G.ball.aimT);
      P.settle();
      return { at, launched, hit: evs[0] || 'none', cold: G.flags.c4_coldHits || 0 };
    };
    const want = (i) => discs.find((t) => t.seal === i);
    // (in front of a disc: toward the middle on the old ring; out along its face where it has one, SPELLS-UNIQUE-2112's fan)
    const front = (t, r = 2.6) => { const S = t.seal != null ? D.seals[t.seal] : D.cold[t.cold]; if (S?.face) return [t.x + S.face.x * r - D.x, t.z + S.face.z * r - D.z];
      const dx = D.x - t.x, dz = D.z - t.z, d = Math.hypot(dx, dz); return [t.x + (dx / d) * r - D.x, t.z + (dz / d) * r - D.z]; };
    // SPELLS-UNIQUE-2112's fan of pillars round the last ramp's foot (6.6 m out, 0.5 rad past the crack): its spots are
    // round the foot, each throw across the fan at a warm disc off to the side
    if (!PASSBY) { const fa = Math.atan2(D.crack.z - D.z, D.crack.x - D.x) + 0.5, ix = -Math.cos(fa), iz = -Math.sin(fa), lx = -Math.sin(fa), lz = Math.cos(fa), Fx = Math.cos(fa) * 6.6, Fz = Math.sin(fa) * 6.6;
      const at = (i, l) => [+(Fx + ix * i + lx * l).toFixed(2), +(Fz + iz * i + lz * l).toFixed(2)];
      PASSBY = [[...at(0, 2.2), 0], [...at(0, -2.2), 2], [...at(1.2, 1.5), 1], [...at(1.2, -1.5), 1], [...at(1.0, 2.6), 0], [...at(1.0, -2.6), 2], [...at(0.4, 0), 0]]; }
    const out = { passby: [], controls: [] };
    for (const [x, z, i] of PASSBY) out.passby.push({ want: 'seal' + i, ...throwFrom(x, z, want(i)) });
    for (const i of [0, 1, 2]) { const [x, z] = front(want(i)); out.controls.push({ want: 'seal' + i, ...throwFrom(x, z, want(i)) }); }
    // a throw aimed at a cold disc still thuds and shuts the open ones: seal0 opened, then cold0 from in front of it
    { const [x, z] = front(want(0)); const a = throwFrom(x, z, want(0)); const c0 = discs.find((t) => t.cold === 0), [cx, cz] = front(c0);
      const cold0 = G.flags.c4_coldHits || 0; const b = throwFrom(cx, cz, c0, { fresh: false });
      out.cold = { a, b, cold0, open: [0, 1, 2].map((k) => !!G.flags['c4_seal' + k]), glow: D.seals.map((s) => s.on) }; }
    // ISO: a ball the game aims at a mite (frozen in front of cold1) that gets past it to cold1: the mite stepped aside
    // after the release, and the flying ball is put on cold1's face
    { reset(); const m = mites.find((e) => e.kind === 'mite' || /mite/.test(e.def?.id || '')) || mites[0];
      const c1 = discs.find((t) => t.cold === 1), [cx, cz] = front(c1, 3.6);
      for (let w = 0; w < 150 && G.ball.state !== 'idle'; w++) G.step(1 / 30);
      P.go(D.x + cx, D.z + cz, { tol: 0.3, maxT: 30, fight: false }); P.settle();
      const ux = (c1.x - h.pos.x), uz = (c1.z - h.pos.z), ud = Math.hypot(ux, uz);
      m.present = true; const upd = m.update; m.update = function () {}; m.hp = 99;
      m.pos.set(h.pos.x + (ux / ud) * 1.8, G.physics.groundAt(h.pos.x + (ux / ud) * 1.8, h.pos.z + (uz / ud) * 1.8, D.bottomY + 1), h.pos.z + (uz / ud) * 1.8);
      P.face(m.pos.x, m.pos.z); G.step(1 / 30);
      const aimed = name(G.targeting.throwTarget({ x: Math.sin(h.angle), z: Math.cos(h.angle) }));
      const cold0 = G.flags.c4_coldHits || 0; evs = [];
      P.tap('KeyF', 0.05);
      for (let s = 0; s < 30 && (G.ball.state !== 'fly' || G.ball.reseat); s++) G.step(1 / 60);   // (out of his hand: the release frame has run)
      const launched = name(G.ball.aimT), flying = G.ball.state;
      m.pos.x += (uz / ud) * 2.5; m.pos.z -= (ux / ud) * 2.5;   // (it steps aside)
      G.ball.pos.set(c1.x + ((h.pos.x - c1.x) / ud) * 0.5, c1.y, c1.z + ((h.pos.z - c1.z) / ud) * 0.5);   // (the ball on cold1's face)
      G.step(1 / 60);
      for (let s = 0; s < 120 && G.ball.state !== 'idle'; s++) G.step(1 / 30);
      P.settle();
      out.mite = { aimed, launched, flying, hit: evs[0] || 'none', cold: (G.flags.c4_coldHits || 0) - cold0 };
      m.update = upd; m.present = false; }
    C.coldHit = ch; C.openSeal = os;
    for (const e of mites) e.present = true;
    return out;
  }, spots);
};

// (SPELLS-UNIQUE-2112 moved the discs to a fan round the last ramp's foot: the two legs this test was written for run on the
//  old ring with ?spellsunique=old; the fan is a third leg, with the switch on)
for (const [label, query] of [['new', '&spellsunique=old'], ['old', '&discaim2012=old&spellsunique=old'], ['fan', '']]) {
  const R = await leg(query, label === 'fan' ? null : PASSBY);
  for (const r of [...R.passby, ...R.controls]) log(label, JSON.stringify(r));
  log(label, 'cold', JSON.stringify(R.cold)); log(label, 'mite', JSON.stringify(R.mite));
  const there = [...R.passby, ...R.controls].every((r) => !/^not there/.test(r.r || ''));
  check(`${label}: he reached every throwing spot on foot (INPUT)`, there, [...R.passby, ...R.controls].filter((r) => r.r).map((r) => [r.want, r.at, r.r]));
  check(`${label}: the game aims every throw at the warm disc he faces`, [...R.passby, ...R.controls].every((r) => r.launched === r.want), [...R.passby, ...R.controls].map((r) => [r.want, r.at, r.launched]));
  check(`${label}: from in front of each warm disc it opens (controls, INPUT)`, R.controls.every((r) => r.hit === r.want), R.controls);
  const coldHits = R.passby.filter((r) => r.hit.startsWith('cold')).length, wrong = R.passby.filter((r) => r.hit !== r.want);
  if (label !== 'old') {
    check('new: from the floor\'s sides and far side, every throw aimed at a warm disc opens that disc (INPUT)', wrong.length === 0, wrong);
    check('new: no throw aimed at a warm disc struck a cold one', coldHits === 0, R.passby);
    check('new: a ball the game aimed at a mite is not answered by a cold disc it reaches (ISO)', R.mite.aimed === 'enemy' && R.mite.launched === 'enemy' && R.mite.flying === 'fly' && R.mite.hit === 'none' && R.mite.cold === 0, R.mite);
  } else {
    check('old: the fault shows: most of those throws were answered by a cold disc', coldHits >= 4, { coldHits, of: R.passby.length, wrong });
    check('old: a ball aimed at a mite that reaches a cold disc shuts the seals, as before (ISO)', R.mite.launched === 'enemy' && R.mite.hit === 'cold1' && R.mite.cold === 1, R.mite);
  }
  check(`${label}: a throw aimed at a cold disc still thuds and shuts the open one (INPUT)`, R.cold.a.hit === 'seal0' && R.cold.b.launched === 'cold0' && R.cold.b.hit === 'cold0' && R.cold.b.cold === R.cold.cold0 + 1 && !R.cold.open.some(Boolean) && !R.cold.glow.some(Boolean), R.cold);
}
await browser.close();
done();
