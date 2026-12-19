// LIFE-165 phase B, the Water Office (src/game/story/life165b.js): the quest "The Refund Form" and mini-boss B3, the
// meter drone. Short, by the game's own movement (the player harness steers with the keys; the ball thrown with F):
//   - chapter 2: the office is Citadel's and there is no drone in it;
//   - chapter 4 (dig): the office's street door is open; the drone is there, in its arena, and gone once he is out;
//     Gilbert tells his claim (l165_of1); the district meter reads normal and Mira says so (l165_of2);
//   - the fight: a ball outside the cool-down glances off (hp unchanged); out of the arena (Mira's hall) it never
//     winds up and never leaves its leash; a save made mid-fight loads with the drone back at its start (hp 3); three
//     hits in its cool-downs beat it (l165_b_drone), the drum lies where it fell, taken (l165_of3); Mira stamps
//     (l165_of4 = 1, EXHIBIT A on her desk); the office again: no drone; Gilbert pays 5 kashes (l165_of4 = 2);
//   - chapter 8 (evacuation): no drone, even with the flag cleared;
// then ?life165b=old: no door in chapter 4, no drone or lines, and a save made inside the office loads and walks out.
// SERVE=1 answers this checkout. Automated runtime only (SwiftShader).
import { launch, open, menu, done, checker } from './lib/boot.mjs';
const { check } = checker({ info: 'always' });
let { browser, page } = await launch();
const ev = (f, a) => page.evaluate(f, a);
const PRO = () => { game.step(0.2); P.settle(); const s = game.room?.searches?.[0]; if (s) P.use(s.x, s.z); const e = game.room?.exits.find((x) => !x.room); if (e) P.through(e.x, e.z); P.settle(); game.flags.prologueDone = true; return { chapter: game.story.cur?.key }; };
// (people162's way to chapter 4, as tests/life165.mjs; the water back and Vesk's task done, as a real save has them)
const CH1 = () => { const G = game; P.settle(); if (G.room) { const e = G.room.exits.find((x) => !x.room); if (e) P.through(e.x, e.z); P.settle(); }
  Object.assign(G.flags, { prologueDone: true, intro: true, chapter: 1, chapterKey: 'project', c1_started: true, c1_radio: true, c1_task: true, c1_water: true, c1_veskGone: true, c1_plan: true });
  if (G.story.cur?.key !== 'project') { G.story.nextChapter(); P.settle(); }
  return { chapter: G.story.cur?.key }; };
const CH = () => { const G = game; P.settle();
  if (G.room) { const e = G.room.exits.find((x) => !x.room); if (e) P.through(e.x, e.z); P.settle(); }
  Object.assign(G.flags, { c1_done: true });
  G.hero.hasBall = true; for (let i = 0; i < 3 && !G.story.cur?.toShell; i++) { G.story.nextChapter(); P.settle(); }
  Object.assign(G.flags, { c2_plan: true, c2_planBack: true, c2_okuOK: true, c2_cog: true, c2_cyl: true, c2_key: true, c2_broadcast: true, c2_shield: true, c2_veskDown: true });
  G.story.cur.toShell(); P.settle(); G.step(1.5); P.settle();
  return { chapter: G.story.cur?.key }; };
const HELP = () => {
  const G = game, L = G.story.l165b, O = { OX: 0, OZ: 0 };
  window.SAID = [];
  const f0 = L.chain.bind(L); L.chain = (a, ...r) => { window.SAID.push(...a.map((q) => q[1])); return f0(a, ...r); };
  const l0 = L.look.bind(L); L.look = (a, ...r) => { window.SAID.push(...a); return l0(a, ...r); };
  // (every frame of ours: where the drone is, and whether it winds up while he is out of its arena)
  window.WATCH = { out: 0, maxOut: 0, windOut: 0, frames: 0, outA: 0, maxZ: 0 };
  const u0 = L.update.bind(L); L.update = (dt) => { u0(dt); const e = L.drone; if (!e?.alive || !e.present) return; const W = window.WATCH; W.frames++;
    const [px, pz] = L.P(e.pos.x, e.pos.z); if (px > 9.13 || pz > 9.13) W.outA++; W.maxZ = Math.max(W.maxZ, pz);
    if (!L.inArena(e.pos, 0)) { W.out++; const c = L.clampXZ(e.pos.x, e.pos.z, 0); W.maxOut = Math.max(W.maxOut, Math.hypot(c.x - e.pos.x, c.z - e.pos.z)); }
    if (e.state === 'windup' && !L.inArena(G.hero.pos)) W.windOut++; };
  void O;
  const door = () => G.story.doors().find((q) => q.room === 'office');
  window.LB = {
    door: () => !!door(),
    // outdoors by the office's street door (out of any room or other island first)
    street: () => {
      if (G.room && !G.room.outdoor) { const e = G.room.exits.find((x) => !x.room); if (e) P.through(e.x, e.z); P.settle(); }
      const o = G.world.houses.find((h) => h.id === 'water').door;
      if (G.room) G.exitRoom({ x: o.x - 2.6, z: o.z, a: Math.PI / 2 }, true, true); else P.go(o.x - 2.6, o.z, { tol: 0.5 });
      G.step(0.3); P.settle();
      return { room: G.room?.id ?? 'citadel' };
    },
    enter: () => {
      LB.street();
      let e = P.enter('office'); if (G.room?.id !== 'office') { P.settle(); e = P.enter('office'); }
      return { r: e.r, room: G.room?.id ?? 'citadel' };
    },
    out: () => { const e = G.room?.exits?.find((x) => !x.room); if (e) P.through(e.x, e.z); P.settle(); return { room: G.room?.id ?? 'citadel', drone: G.enemies.some((q) => q.def?.id === 'l165b_drone'), ld: !!L.drone }; },
    drone: () => { const e = L.drone; if (!e) return { here: false, listed: G.enemies.some((q) => q.def?.id === 'l165b_drone') };
      const h = L.W(4.8, 5.2); return { here: true, listed: G.enemies.includes(e), alive: e.alive, present: e.present, hp: e.hp, state: e.state, arena: L.inArena(e.pos, 0), home: +Math.hypot(e.pos.x - h.x, e.pos.z - h.z).toFixed(2), at: L.P(e.pos.x, e.pos.z).map((v) => +v.toFixed(1)) }; },
    talk: (id) => { window.SAID.length = 0; const t = P.talk(id); P.settle(); return { r: t.r, keys: window.SAID.slice() }; },
    use: (id) => { const T = L.thingsHere().find((q) => q.id === id); if (!T) return { r: 'no thing ' + id, things: L.thingsHere().map((q) => q.id) }; window.SAID.length = 0; const u = P.use(T.x, T.z, { kind: 'l165b' }); P.settle(); return { r: u.r, kind: u.target?.kind, keys: window.SAID.slice() }; },
    things: () => L.thingsHere().map((q) => q.id),
    flags: () => Object.fromEntries(['l165_of1', 'l165_of2', 'l165_of3', 'l165_of4', 'l165_b_drone'].map((k) => [k, G.flags[k] ?? null])),
    prop: (n) => { const o = G.room?.group?.getObjectByName(n); return o ? o.visible : null; },
    // to a spot in the office (plan metres), walking
    go: (px, pz) => { const w = L.W(px, pz); const r = P.go(w.x, w.z, { tol: 0.5, fight: false }); return { r: r.r, arena: L.inArena(G.hero.pos) }; },
    // a ball thrown while the drone is not cooling down (it patrols, or winds up): glances, hp unchanged
    early: () => {
      const e = L.drone, s0 = e.struck; let hit = null;
      e.struck = function (p) { const open = this.openT, res = s0.call(this, p); hit = { open: +open.toFixed(2), res }; return res; };
      const out = [];
      for (let k = 0; k < 4; k++) {
        for (let i = 0; i < 300 && e.openT > 0; i++) G.step(1 / 30);
        const hp0 = e.hp; hit = null; G.hero.hp = G.hero.maxHp; P.throwAt(e.pos.x, e.pos.z); P.settle();
        out.push({ hp0, hp: e.hp, hit });
        if (hit && hit.open <= 0) break;   // (struck while not cooling: the case asked)
      }
      e.struck = s0;
      return { alive: e.alive, last: out[out.length - 1], out };
    },
    // wait for its shot (his life topped up), then a ball in its cool-down; returns the hits so far
    duel: (n) => {
      const e = L.drone, h = G.hero, log = [], hp1 = e.hp, want = Math.max(0, e.hp - n);
      for (let k = 0; k < 14 && e.alive && e.hp > want; k++) {
        let t = 0; while (e.alive && e.openT <= 0 && t < 10) { h.hp = h.maxHp; if (G.state !== 'play') P.settle(); G.step(1 / 30); t += 1 / 30; }
        if (!e.alive) break;
        const hp0 = e.hp, open = +e.openT.toFixed(2); h.hp = h.maxHp; P.throwAt(e.pos.x, e.pos.z); h.hp = h.maxHp; P.settle();
        log.push({ open, hp0, hp: e.hp });
      }
      return { hits: hp1 - Math.max(0, e.hp), alive: e.alive, log };
    },
    // the save as it stands, loaded (Continue), as a Retry would
    reload: () => { G.save(false); G.startContinue(); for (let i = 0; i < 900 && (G.trans || G.state !== 'play'); i++) { if (G.state === 'dialog') G.input.taps.add('KeyE'); G.step(1 / 30); } P.settle(); return { room: G.room?.id }; },
    coins: () => G.hero.coins,
    to: (key) => { for (let i = 0; i < 8 && G.story.cur?.key !== key; i++) { G.story.nextChapter(); P.settle(); } return { chapter: G.story.cur?.key }; },
    // a save made inside the office (the drone's room), loaded: on its floor, and its door lets him out
    loadInside: () => {
      G.regions.ensure('office', 'test'); const c = G.regions.centreOf('office');
      G.save(false); const s = JSON.parse(localStorage.getItem('lba3_save_v1')); s.room = 'office'; s.hero.x = c.x; s.hero.z = c.z; delete s.hero.floor; localStorage.setItem('lba3_save_v1', JSON.stringify(s));
      G.startContinue(); for (let i = 0; i < 900 && (G.trans || G.state !== 'play'); i++) { if (G.state === 'dialog') G.input.taps.add('KeyE'); G.step(1 / 30); } P.settle();
      const room = G.room?.id, on = G.onRoomFloor(G.room, { x: G.hero.pos.x, z: G.hero.pos.z }), drone = G.enemies.some((q) => q.def?.id === 'l165b_drone');
      const e = G.room?.exits?.find((x) => !x.room); if (e) P.through(e.x, e.z);
      return { room, on, drone, out: G.room?.id ?? 'citadel' };
    },
  };
};
const boot = async (q) => { await open(page, '?nocine' + q); await menu(page, 'new'); const c = await ev(PRO); await ev(HELP); return c; };

// ---------------------------------------------------------------- on
let r = await boot('');
check('chapter 1, out of the house', r.chapter === 'well', r);
r = await ev(CH1);
check('chapter 2 (project)', r.chapter === 'project', r);
r = await ev(() => LB.enter());
check('chapter 2: in the office by its door', r.room === 'office', r);
r = await ev(() => LB.drone());
check('chapter 2: no drone in the office (the window is chapters 4-7)', !r.here && !r.listed, r);

r = await ev(CH);
check('chapter 4 (dig)', r.chapter === 'dig', r);
r = await ev(() => ({ door: LB.door(), flags: LB.flags() }));
check('chapter 4: the office\'s street door is open (it is shut there without this), no flag yet', r.door && Object.values(r.flags).every((v) => v == null), r);
r = await ev(() => LB.enter());
check('chapter 4: in the office by its door', r.room === 'office', r);
r = await ev(() => LB.drone());
check('chapter 4: the drone is there, by the mains, in its arena, hp 3', r.here && r.listed && r.alive && r.present && r.arena && r.hp === 3 && r.home < 3, r);
// FIGHT-1812c (PLAY-1812b: "a blue ghost behind the roof edge at the mains room's door"): the divider by Door2 stood
// 1.15 m (its rounded ends 1.23) between the camera and him where he stood just inside the door, so his legs drew as the
// see-through silhouette. Now it is cut down to the rim while he stands there (the far walls' cut-away), whole again
// when he is in the middle of the mains room or out in the corridor; nothing between the camera and his feet or knees
const OLD1812 = /fight1812=old/.test((process.env.QUERY || '') + (process.env.Q || ''));
r = await ev(async () => { const THREE = await import('three'); const G = game, R = G.room, c = R.center, h = G.hero, OX = (0.43 + 38.6) / 2, OZ = (0.43 + 34.4) / 2;
  const p0 = h.pos.clone(), div = (R.cut161 || []).find((w) => w.side === 'w' && w.reach), at = (px, pz) => { h.pos.set(c.x + px - OX, h.pos.y, c.z + pz - OZ); h.vel?.set?.(0, 0, 0); for (let i = 0; i < 20; i++) { h.hp = h.maxHp; G.step(1 / 30); } };
  const seen = () => { const heroSet = new Set(); h.rig.root.traverse((o) => heroSet.add(o)); const ms = []; G.scene.traverse((o) => { if (!o.isMesh || heroSet.has(o)) return; for (let q = o; q; q = q.parent) if (!q.visible) return; ms.push(o); });
    const rc = new THREE.Raycaster(), out = {}; G.renderer.render?.();
    for (const [k, y] of [['feet', 0.1], ['knee', 0.5]]) { const t = new THREE.Vector3(h.pos.x, h.pos.y + y, h.pos.z), o = G.camera.position.clone(), d = t.clone().sub(o), L = d.length(); rc.set(o, d.normalize()); rc.far = L - 0.25;
      out[k] = rc.intersectObjects(ms, false).filter((x) => !x.object.isSprite && !(x.object.material?.transparent && x.object.material.opacity < 0.5)).length; }
    return out; };
  at(8.4, 7.83); const door = { cut: div?.cut ?? null, ...seen() };
  at(5, 5); const mid = div?.cut ?? null; at(11.5, 7.8); const corr = div?.cut ?? null;
  at(26.7, 27.0); const door1 = seen(); at(26.7, 30.5); const hall1 = seen(); h.pos.copy(p0); G.step(0.1);
  return { div: !!div, door, mid, corr, door1, hall1, cuts: (R.cut161 || []).filter((w) => w.reach).length }; });
if (!OLD1812) check('FIGHT-1812c: just inside the mains room\'s door the divider is cut to the rim, nothing between the camera and his feet or knees (no blue ghost); whole again in the room\'s middle and in the corridor', r.div && r.door.cut === true && r.door.feet === 0 && r.door.knee === 0 && r.mid === false && r.corr === false, r);
else check('?fight1812=old: the divider by the mains room\'s door is never cut, as before', !r.div, r);
console.log('(FIGHT-1812c: the reception\'s divider by Door1, him just west of it: what hides his feet and knees)', JSON.stringify({ door1: r.door1, hall1: r.hall1 }));
r = await ev(() => LB.out());
check('out of the office: the drone is gone with it', r.room === 'citadel' && !r.drone && !r.ld, r);

// Gilbert's claim (he is where the cast has him, outdoors), Mira's word, the meter
await ev(() => { game.hero.coins = 10; });
r = await ev(() => LB.talk('gilbert'));
check('Gilbert tells his claim', r.r === 'talked' && r.keys[0] === 'l165b_gil_claim1' && r.keys.includes('l165b_gil_claim2'), r);
r = await ev(() => LB.flags());
check('the claim heard (l165_of1)', r.l165_of1 === true, r);
await ev(() => LB.enter());
r = await ev(() => LB.talk('mira'));
check('Mira: no reading, no stamp', r.r === 'talked' && r.keys[0] === 'l165b_mira_noread', r);
r = await ev(() => LB.use('meter'));
check('the district meter reads normal; Mira: "Figures don\'t lie." (l165_of2)', r.r === 'used' && r.kind === 'l165b' && r.keys.includes('l165b_meter') && r.keys.includes('l165b_mira_figures'), r);

// the fight: in the mains room, by its door
r = await ev(() => LB.go(7.8, 7.6));
check('in the mains room (the arena)', r.arena, r);
r = await ev(() => LB.early());
check('a ball outside its cool-down glances off: hp unchanged', r.alive && r.last.hit?.open <= 0 && r.last.hit.res === 'blocked' && r.last.hp === r.last.hp0, r);
r = await ev(() => LB.duel(1));
check('a ball in its cool-down after a shot lands (one hit each cool-down)', r.hits === 1 && r.alive && r.log.every((q) => q.hp === q.hp0 - 1), r);
// fair at the doorways: from the mains room it fires at him in the corridor only where his ball could come back along
// the same line (a door frame shields both ways). The pairs where the bolt's thin line is clear but a ball's is not:
// pinned there, it never winds up, and his ball from that spot does not reach it; on a clean line it does wind up
r = await ev(() => {
  const L = game.story.l165b, e = L.drone, h = game.hero, PH = game.physics, thin = Object.getPrototypeOf(Object.getPrototypeOf(e)).clearShot;
  const put = (a, px, pz) => { const w = L.W(px, pz); a.pos.x = w.x; a.pos.z = w.z; };
  const look = () => PH.lineOfSight(e.pos.x, e.pos.y + e.hover, e.pos.z, h.pos.x, h.pos.y + 1.2, h.pos.z) && thin.call(e, h);
  const shielded = [], clean = [], hpWas = e.hp;
  for (let dx = 5.0; dx <= 8.6; dx += 0.4) for (let dz = 2.0; dz <= 8.8; dz += 0.4) for (let hx = 10.0; hx <= 16.0; hx += 0.6) for (const hz of [7.0, 7.5, 8.0, 8.6]) {
    put(e, dx, dz); put(h, hx, hz);
    if (Math.hypot(e.pos.x - h.pos.x, e.pos.z - h.pos.z) > 7.5 || !look()) continue;
    (e.clearShot(h) ? clean : shielded).push([dx, dz, hx, hz].map((v) => +v.toFixed(1)));
  }
  // pinned at a pair, chasing and cool: does it wind up within 2 s?
  const wind = (q) => { let n = 0; e.state = 'chase'; e.stateT = 0; e.coolT = 0; e.hurtT = 0;
    for (let i = 0; i < 60; i++) { put(e, q[0], q[1]); put(h, q[2], q[3]); h.hp = h.maxHp; game.step(1 / 30); if (e.state === 'windup') n++; }
    game.bolts.clear(); e.state = 'chase'; e.coolT = 0; return n; };
  const pick = (a) => a[Math.floor(a.length / 2)];
  const S = shielded.length ? pick(shielded) : null, C = clean.length ? pick(clean) : null;
  const wS = shielded.slice(0, 12).map(wind).reduce((a, b) => a + b, 0), wC = C ? wind(C) : 0;
  // his ball from a spot at it (the drone pinned, not firing): does it reach it? (struck: hit or glanced)
  const throwAt = (q) => { const s0 = e.struck; let got = 0; e.struck = function (p) { got++; return s0.call(this, p); };
    put(e, q[0], q[1]); put(h, q[2], q[3]); e.state = 'chase'; e.coolT = 5; e.openT = 0; game.ball.reset?.(); P.face(e.pos.x, e.pos.z); P.tap('KeyF', 0.05);
    for (let i = 0; i < 48; i++) { put(e, q[0], q[1]); e.coolT = 5; e.openT = 0; h.hp = h.maxHp; game.step(1 / 30); }   // (not cooling: a ball that gets there glances)
    e.struck = s0; P.settle(); return got; };
  const ball = S ? throwAt(S) : null;
  // (the clean lines at the frame's very edge: a shielded pair's drone spot, his spot within 0.7 m of it; where it fires
  //  from there, his ball gets there too)
  const edge = clean.filter((c) => shielded.some((q) => q[0] === c[0] && q[1] === c[1] && Math.hypot(q[2] - c[2], q[3] - c[3]) < 0.7));
  const pickN = (a, n) => Array.from({ length: Math.min(n, a.length) }, (_, i) => a[Math.floor((i + 0.5) * a.length / Math.min(n, a.length))]);
  const edgeHits = pickN(edge, 6).map((q) => ({ q, got: throwAt(q) }));
  const back = L.W(7.8, 7.6); h.pos.x = back.x; h.pos.z = back.z; put(e, 4.8, 5.2); game.bolts.clear(); e.coolT = 0; e.openT = 0; e.hp = hpWas; h.hp = h.maxHp;   // (the probe's throws counted for nothing)
  return { shielded: shielded.length, clean: clean.length, edge: edge.length, S, C, wS, wC, ball, edgeHits, alive: e.alive };
});
check('fair at the doorways: where a door frame stops his ball, it never winds up at him; on a clean line it does', r.shielded > 0 && r.clean > 0 && r.wS === 0 && r.wC > 0 && r.alive, r);
check('…and his ball from such a spot does not reach it either (the frame shields both ways)', r.ball === 0, r);
check('…while on the clean lines at the frame\'s edge, where it may fire, his ball does reach it', r.edgeHits.length > 0 && r.edgeHits.every((q) => q.got > 0), r.edgeHits);
r = await ev(() => { const L = game.story.l165b, e = L.drone, seen = []; for (const [px, pz] of [[16.0, 7.83], [14.8, 11.0], [10.0, 16.5], [14.0, 18.5]]) { LB.go(px, pz); for (let i = 0; i < 150; i++) { game.hero.hp = game.hero.maxHp; game.step(1 / 30); } P.settle(); seen.push(L.P(e.pos.x, e.pos.z).map((v) => +v.toFixed(1))); }
  const w = { ...window.WATCH }; const s0 = L.W(10.0, 22.5); e.pos.x = s0.x; e.pos.z = s0.z; game.step(1 / 30); const held = L.P(e.pos.x, e.pos.z)[1];   // (put past the middle: held at it)
  return { seen, w, held: +held.toFixed(2), alive: e.alive }; });
check('it follows him out of the mains room into the corridor, and stays in its arena', r.alive && r.w.outA > 0 && r.w.maxZ <= 20.0 && r.w.out === 0, r);
check('put past the museum hall\'s middle, it is held at it', r.held <= 20.0 - 0.44, r);
r = await ev(() => { const a = LB.go(21.0, 28.0); window.WATCH.windOut = 0; game.step(6); P.settle(); return { a, d: LB.drone(), w: { ...window.WATCH } }; });
check('in Mira\'s hall (out of its arena): it never winds up at him, and stays in its leash', !r.a.arena && r.w.windOut === 0 && r.d.arena, r);
r = await ev(() => LB.reload());
r = await ev(() => ({ room: game.room?.id, d: LB.drone(), f: LB.flags() }));
check('a save made mid-fight loads with the drone back at its start (hp 3), nothing of the fight saved', r.room === 'office' && r.d.here && r.d.hp === 3 && r.d.home < 3 && !r.f.l165_b_drone, r);
r = await ev(() => { LB.go(7.8, 7.6); return LB.duel(3); });
check('three hits in its cool-downs beat it', r.hits === 3 && !r.alive, r);
r = await ev(() => { game.step(1); P.settle(); return { f: LB.flags(), things: LB.things(), drum: LB.prop('l165b_drum'), w: { ...window.WATCH }, killed: game.killed.includes('l165b_drone') }; });
check('beaten (l165_b_drone saved), its reading drum lies there', r.f.l165_b_drone === true && r.things.includes('drum') && r.drum === true && !r.killed, r);
check('all fight long it kept to its leash (the mains room, the corridor, the hall\'s north half)', r.w.frames > 100 && r.w.out === 0, r.w);
r = await ev(() => ({ ...LB.use('drum'), inv: game.story.items().some((i) => i.id === 'l165b_drum'), f: LB.flags() }));
check('the drum taken (l165_of3), in the inventory', r.r === 'used' && r.keys[0] === 'l165b_drum_take' && r.inv && r.f.l165_of3 === true, r);
r = await ev(() => ({ u: LB.talk('mira'), f: LB.flags(), ex: LB.prop('l165b_exhibit') }));
check('Mira stamps the claim: "Figures don\'t lie. People who read them do." EXHIBIT A on her desk (l165_of4 = 1)', r.u.keys.includes('l165b_mira_stamp2') && r.f.l165_of4 === 1 && r.ex === true, r);
r = await ev(() => { LB.out(); LB.enter(); return { room: game.room?.id, d: LB.drone(), things: LB.things() }; });
check('the office again: no drone, no drum', r.room === 'office' && !r.d.here && !r.d.listed && !r.things.includes('drum'), r);
r = await ev(() => { LB.out(); const c0 = LB.coins(); const u = LB.talk('gilbert'); return { u, paid: LB.coins() - c0, f: LB.flags() }; });
check('Gilbert pays 5 kashes, "an advance on my refund" (l165_of4 = 2)', r.u.keys.includes('l165b_gil_pay') && r.paid === 5 && r.f.l165_of4 === 2, r);
r = await ev(() => { const c0 = LB.coins(); const u = LB.talk('gilbert'); return { u, paid: LB.coins() - c0 }; });
check('…once', !r.u.keys.includes('l165b_gil_pay') && r.paid === 0, r);
r = await ev(() => { game.save(false); const s = JSON.parse(localStorage.getItem('lba3_save_v1')); return Object.fromEntries(Object.entries(s.flags).filter(([k]) => /^l165_(of|b_)/.test(k))); });
check('the save holds only l165_of1..4 and l165_b_drone', Object.keys(r).sort().join() === 'l165_b_drone,l165_of1,l165_of2,l165_of3,l165_of4', r);

// chapter 8: gone, even unbeaten
r = await ev(() => { delete game.flags.l165_b_drone; return LB.to('evacuation'); });
check('chapter 8 (evacuation)', r.chapter === 'evacuation', r);
r = await ev(() => ({ e: LB.enter(), d: LB.drone() }));
check('chapter 8: in the office, and no drone (gone from chapter 8)', r.e.room === 'office' && !r.d.here && !r.d.listed, r);
await browser.close();

// ---------------------------------------------------------------- ?life165b=old
({ browser, page } = await launch());
await boot('&life165b=old');
await ev(CH1);
r = await ev(CH);
r = await ev(() => ({ chapter: game.story.cur?.key, on: game.story.l165b.on, door: LB.door(), l165: game.story.l165.on }));
check('?life165b=old: chapter 4, phase B off (phase A on), the office door shut as before', r.chapter === 'dig' && !r.on && r.l165 && !r.door, r);
r = await ev(() => { LB.street(); return LB.talk('gilbert'); });
check('?life165b=old: Gilbert has no claim', r.r === 'talked' && !r.keys.some((k) => /^l165b_/.test(k)), r);
r = await ev(() => LB.loadInside());
check('?life165b=old: a save made inside the office loads on its floor, no drone, and the door lets him out', r.room === 'office' && r.on && !r.drone && r.out === 'citadel', r);
await browser.close();
done();
