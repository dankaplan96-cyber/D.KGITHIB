// PLACES-164 §6: the old mill's work line on Zeelich (story/millwork.js), staged by the story's own flags as tests/mills.mjs
// does, the brakes hit by real ball throws (KeyF):
//  - chapter 3: the belt runs, Dusa at her cart; braked: the sack hangs over the lip, she sits under the awning
//  - the shield open: she waits at the cart; hers let go first: the sack drops, "Could've warned me." over her head, no box
//  - the council with east let go in chapter 3: hers is not first ("Saw the others go"); south: dust, no words, no box
//  - the network (one of three let go): no sack, the cart against the wall, the hoist's landing clear, its sling offered
//  - ten visits: one set of props, one Dusa; ?places164=old: none, and the old box after a release
// Automated runtime only (SwiftShader); no pictures (Zeelich is past chapter 2).
import { launch, open, menu, checker } from './lib/boot.mjs';
const { check, done } = checker({ info: 'always' });
let { browser, page } = await launch();
const ev = (fn, arg) => page.evaluate(fn, arg);
const helpers = () => ev(() => {
  const G = game; G.testFreeze = true;
  window.SAID = []; const say0 = G.say.bind(G); G.say = (n, l, ...r) => { SAID.push([].concat(l).join(' ')); return say0(n, l, ...r); };
  window.T = {
    tap(c) { G.input.taps.add(c); G.step(1 / 60); },
    talkAll(max = 80) { for (let i = 0; i < max && G.state !== 'play'; i++) { G.input.taps.add('KeyE'); G.step(0.05); } G.step(0.3); },
    tp(x, z, a = 0) { const h = G.hero; h.pos.set(x, G.physics.groundAt(x, z), z); h.angle = a; h.onGround = true; h.vy = 0; h.vel?.set(0, 0); if (G.camRig.lba) G.camRig.lba.init = false; G.step(0.1); },
    npc(id) { return G.npcs.find((n) => n.def.id === id); },
    talk(id) { const n = T.npc(id), h = G.hero; h.pos.set(n.pos.x + Math.sin(n.angle) * 1.4, n.pos.y, n.pos.z + Math.cos(n.angle) * 1.4); h.onGround = true; h.angle = Math.atan2(n.pos.x - h.pos.x, n.pos.z - h.pos.z); G.step(0.8); T.tap('KeyE'); G.step(0.05); T.talkAll(); },
    out() { const e = G.room.exits[0]; T.tp(e.x, e.z); G.step(1.6); T.talkAll(); return G.room?.id ?? 'out'; },
    // a real throw from a few metres round the brake; no talk key pressed after it (a box would stay up: `box`)
    throwAt(m, doneFn) { const b = m.brake; let box = false; for (let k = 0; k < 12 && !doneFn(); k++) { const a = k * 0.55, x = b.x + Math.sin(a) * 5, z = b.z + Math.cos(a) * 5; T.tp(x, z); G.hero.angle = Math.atan2(b.x - x, b.z - z); G.ball.state = 'idle'; T.tap('KeyF'); for (let i = 0; i < 44; i++) { G.step(0.05); box ||= G.state === 'dialog'; } } return { ok: doneFn(), box }; },
    mw() { const W = G.story.zlife.mw, P = W.P, n = T.npc('zm_dusa'), Z = G.rooms.zeelich, F = W.frame(), foot = W.at(4.45, 4.75), cw = P && new THREE_V(P.C), sk = P && new THREE_V(P.S);
      return { st: W.state(), mode: P?.mode, sack: !!P?.S.visible, sackR: sk ? +Math.hypot(sk.x - F.x, sk.z - F.z).toFixed(2) : null, sackY: sk ? +(sk.y - F.y).toFixed(2) : null,
        cartFoot: cw ? +Math.hypot(cw.x - foot.x, cw.z - foot.z).toFixed(2) : null, here: !!n?.present, anim: n?.forceAnim ?? null, pinY: n?.pinY != null ? +(n.pinY - F.y).toFixed(2) : null,
        free: !!n && !G.physics.blockedAt(n.pos.x, n.pos.z, n.pos.y + 0.3, 0.3), seen: [n && n.pos.clone().setY(n.pos.y + 1.0), cw && n.pos.clone().set(cw.x, cw.y + 0.6, cw.z)].map((v) => { if (!v) return false; v.project(G.camera); return v.z < 1 && Math.abs(v.x) < 1 && Math.abs(v.y) < 1; }), log: W.log.slice(-3), remark: G.remarks?.cur?.text ?? null, state: G.state, spin: Z.mills.map((m) => m.spinning).join(',') }; },
  };
  window.THREE_V = function (o) { o.updateMatrixWorld(true); const e = o.matrixWorld.elements; return { x: e[12], y: e[13], z: e[14] }; };
});
await open(page, '?nocine');
await menu(page, 'new');
await helpers();

// ---- chapter 3, the key built: the belt runs; the north mill braked by a throw
const a = await ev(() => {
  const G = game; T.talkAll();
  Object.assign(G.flags, { prologueDone: true, intro: true, chapter: 1, chapterKey: 'project', c1_started: true, c1_done: true, c1_radio: true, c1_veskGone: true, c1_plan: true });
  G.hero.hasBall = true; G.story.nextChapter(); G.step(0.5); T.talkAll();
  Object.assign(G.flags, { c2_plan: true, c2_okuOK: true, c2_planBack: true, c2_cog: true, c2_cyl: true, c2_key: true, c2_zoeStart: true, c2_broadcast: true });
  G.story.applyFlags?.(); G.step(0.5); T.talkAll();
  const W = G.story.zlife.mw, m = G.rooms.zeelich.mills[0], F = W.frame(); T.tp(F.x - 6, F.z + 3); for (let i = 0; i < 40; i++) G.step(0.05);
  const u0 = W.P?.u; for (let i = 0; i < 20; i++) G.step(0.05); const run = T.mw(); run.moved = W.P ? W.P.u !== u0 || W.P.mode === 'drop' || W.P.wait > 0 : false;
  const t = T.throwAt(m, () => !!G.flags.c2_mill_north); T.talkAll(); for (let i = 0; i < 160; i++) G.step(0.05);
  return { run, t, brk: T.mw() };
});
check('chapter 3: the belt runs and Dusa stands at her cart on the hoist\'s landing', a.run.st === 'work' && a.run.here && a.run.moved && a.run.cartFoot < 0.2 && a.run.free, a.run);
check('braked by a throw: the sack hangs over the belt\'s lip, she sits on the chair under the awning', a.t.ok && a.brk.st === 'sit' && a.brk.mode === 'hang' && a.brk.sack && a.brk.sackR > 4.2 && a.brk.anim === 'sit' && a.brk.pinY > 0.1 && a.brk.pinY < 0.6, a);

// ---- save → Continue with hers braked: she is still on the chair, the sack still over the lip
await ev(() => game.save(false));
await open(page, '?nocine');
await menu(page, 'continue');
await helpers();
const l = await ev(() => { const G = game; G.step(0.5); T.talkAll(); const F = G.story.zlife.mw.frame(); T.tp(F.x - 6, F.z + 3); for (let i = 0; i < 40; i++) G.step(0.05);
  let groups = 0; G.rooms.zeelich.group.traverse((o) => { if (o.name === 'zm_millwork') groups++; }); return { key: G.flags.chapterKey, ...T.mw(), groups, dusa: G.npcs.filter((x) => x.def.id === 'zm_dusa').length }; });
check('save → Continue: she is on the chair, the sack over the lip; one set of props, one Dusa', l.key === 'zeelich' && l.st === 'sit' && l.anim === 'sit' && l.pinY > 0.1 && l.pinY < 0.6 && l.mode === 'hang' && l.groups === 1 && l.dusa === 1, l);

// ---- the shield open: she waits at the cart; hers let go first
const b = await ev(() => {
  const G = game, m = G.rooms.zeelich.mills[0]; T.talkAll();
  for (const k of ['east', 'south']) T.throwAt(G.rooms.zeelich.mills.find((x) => x.id === k), () => !!G.flags['c2_mill_' + k]), T.talkAll();
  G.flags.c2_shield = true; G.story.cur.shieldDown?.(true); G.step(0.5); T.talkAll(); for (let i = 0; i < 10; i++) G.step(0.05);
  const wait = T.mw(); const s0 = SAID.length;
  const t = T.throwAt(m, () => !!G.flags.c2_free_north); const after = T.mw();
  return { wait, t, after, said: SAID.slice(s0) };
});
check('the shield open: she stands at the cart, the sack still hanging', b.wait.st === 'wait' && b.wait.here && b.wait.anim !== 'sit' && b.wait.mode === 'hang', b.wait);
check('hers let go first: the sack drops on the cart, "Could\'ve warned me." over her head; no box after the hit', b.t.ok && !b.t.box && b.after.log.some((l) => l.said === 'mw_warned') && b.after.st === 'work' && !b.said.some((s) => /springs loose/.test(s)), b);
check('seen from where he threw: her head and the cart inside the frame (a projection, not occlusion)', b.after.seen.every(Boolean), b.after.seen);

// ---- the council, east let go in chapter 3 (and hers not): hers is not the first; south's dust, no words
const c = await ev(() => {
  const G = game; T.talkAll();
  Object.assign(G.flags, { chapter: 7, chapterKey: 'evacuation', c1_water: true, c2_done: true, c8_started: true, c8_vesk: true, c8_done: true, c2_free_north: false, c2_free_east: true });
  G.hero.hasBall = true; G.story.nextChapter(); G.step(0.5); T.talkAll(); if (G.room && G.room.id !== 'zeelich') T.out();
  const sit = T.mw();
  G.flags.c9_form = true; T.talk('oku'); const s0 = SAID.length;
  const Z = G.rooms.zeelich, north = Z.mills[0], south = Z.mills.find((x) => x.id === 'south');
  const tn = T.throwAt(north, () => !!G.flags.c9_free_north); const n = T.mw();
  const ts = T.throwAt(south, () => !!G.flags.c9_free_south); const s = T.mw();
  return { key: G.flags.chapterKey, sit, tn, n, ts, s, said: SAID.slice(s0), ask: !!G.flags.c9_okuAsk };
});
check('the council: she waits at the cart for hers', c.key === 'council' && c.sit.st === 'wait' && c.sit.here && c.sit.mode === 'hang', c.sit);
check('hers let go after east: "Saw the others go." (not the first); no box', c.ask && c.tn.ok && !c.tn.box && c.n.log.some((l) => l.released === 'north' && l.first === false) && c.n.log[c.n.log.length - 1].said === 'mw_ready', c.n);
check('south let go: dust off its sails, no words, no box', c.ts.ok && !c.ts.box && c.s.log.some((l) => l.released === 'south') && !c.said.some((x) => /springs loose/.test(x)), c);

// ---- the network (a save with one of three let go: c9_free_east only): the landing clear, the sling offered
const d = await ev(() => {
  const G = game, f = G.flags; T.talkAll();
  for (const k of ['north', 'south']) { delete f['c9_free_' + k]; delete f['c2_free_' + k]; } f.c2_free_east = false; f.c9_free_east = true;
  Object.assign(f, { c9_oku: true, c9_nara: true, c9_vote: true, exp_base: 1, cn_v: 1, cn_closed: true, cn_kell: true, cn_log: true, cn_stop: true, cn_isoGot: true, cn_isoA: true, cn_isoB: true, cn_iso: true, cn_lane: true }); delete f.exp;
  G.story.chapters.find((x) => x.key === 'council')?.thread?.applyFlags?.();
  G.story.nextChapter(); G.step(0.5); T.talkAll(); if (G.room && G.room.id !== 'zeelich') T.out();
  f.c10_okuAsk = true; G.story.applyFlags?.(); for (let i = 0; i < 10; i++) G.step(0.05);
  const W = G.story.zlife.mw, H = G.story.cur.hoist, p = H.at(5.6), q = H.at(4.75); T.tp(p.x, p.z, Math.atan2(q.x - p.x, q.z - p.z)); G.step(0.6);
  const it = G.findInteractable?.()?.kind;
  return { key: f.chapterKey, net: T.mw(), it };
});
check('the network (one of three let go before): no sack hangs, the cart is against the wall off the landing, she stands by it', d.key === 'network' && d.net.st === 'clear' && !d.net.sack && d.net.cartFoot > 1.5 && d.net.here && d.net.free, d.net);
check('the network: Oku\'s sling at the landing is still offered (c10hoist)', d.it === 'c10hoist', d);

// ---- ten visits: one set of props, one Dusa
const e = await ev(() => {
  const G = game, Z = G.rooms.zeelich, D = Z.workshopDoor;
  for (let i = 0; i < 10; i++) { G.enterRoom('workshop', null, true, true); G.step(0.2); G.exitRoom({ x: D.x, z: D.z + 1.5, a: 0 }, true, true); G.step(0.2); }
  let n = 0; Z.group.traverse((o) => { if (o.name === 'zm_millwork') n++; });
  return { n, dusa: G.npcs.filter((x) => x.def.id === 'zm_dusa').length };
});
check('ten visits: one set of props, one Dusa', e.n === 1 && e.dusa === 1, e);
await browser.close();

// ---- ?places164=old: no work line, no Dusa; a release says the old line in a box
({ browser, page } = await launch());
await open(page, '?nocine&places164=old');
await menu(page, 'new');
await helpers();
const o = await ev(() => {
  const G = game; T.talkAll();
  Object.assign(G.flags, { prologueDone: true, intro: true, chapter: 7, chapterKey: 'evacuation', c1_water: true, c1_done: true, c2_done: true, c2_shield: true, c2_mill_north: true, c2_mill_east: true, c2_mill_south: true, c8_started: true, c8_vesk: true, c8_done: true });
  G.hero.hasBall = true; G.story.nextChapter(); G.step(0.5); T.talkAll(); if (G.room && G.room.id !== 'zeelich') T.out();
  G.flags.c9_form = true; T.talk('oku'); const s0 = SAID.length;
  const t = T.throwAt(G.rooms.zeelich.mills[0], () => !!G.flags.c9_free_north); T.talkAll();
  let n = 0; G.rooms.zeelich.group.traverse((x) => { if (x.name === 'zm_millwork') n++; });
  return { n, dusa: G.npcs.some((x) => x.def.id === 'zm_dusa'), t, said: SAID.slice(s0) };
});
check('?places164=old: no work line, no Dusa; the release says its line in a box, as before', o.n === 0 && !o.dusa && o.t.ok && o.t.box && o.said.some((s) => /springs loose/.test(s)), o);
await browser.close();
done();
