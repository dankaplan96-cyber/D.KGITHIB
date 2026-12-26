// LIFE-165 phase B, the two caves (src/game/story/life165g.js, rooms161m.js): mini-bosses B6 and B7, their lairs, their
// rewards, and the caves' one stone each. Short, by the game's own movement (the player harness steers with the keys; the
// ball thrown with F):
//   - the stone: each cave's rock and floor one family (two stone materials; the monster room's statue cut from its rock);
//   - B6, the old weaver (spidercave): not in chapter 1; from chapter 2 on its shelf in its web funnel, out of reach (a
//     ball there is fended off); it wakes as he comes up the gallery ("That's not a web…", the boss bar); its tell, the
//     pale line from it to him; standing on it after it holds costs a life point and the web slows him (gone after);
//     stepping off once it holds costs nothing; a ball outside its reel is knocked away; in its reel one ball counts (a
//     second in the same reel does not); walked out to the entrance chamber it goes back up onto its shelf, and comes
//     again when he is back; a lost fight is the game's Game Over → Retry (at the cave's door, the weaver on its shelf,
//     nothing beaten); from the second hit its young (two, never in the save), from the fourth three lines in a fan;
//     six: beaten (l165_b_spider); the satchel, webbed until then, gives a clover leaf and 15 kashes (l165_g1); Hedda's
//     line once (l165_g2); the cave again: no weaver;
//   - B7, the sand-horn (monsterroom, chapter 4): in its crater in the cavern; it comes up in the monster room as a mound
//     that hunts him; its ring; standing in it costs 2; out of it, none; a ball on the mound hits sand; its head out of
//     the hole, one ball counts; from the second hit a feint (a smaller ring) and then the real rise; walked down into the
//     cavern it goes back to its crater; Game Over → Retry; four: beaten (l165_b_horn), it sinks for good; the jar gives a
//     clover leaf and 15 kashes (l165_h1); the Hacienda owner's line once (l165_h2);
//   - the save holds only l165_b_spider, l165_g1, l165_g2, l165_b_horn, l165_h1, l165_h2 of it, and no killed entry;
// then ?life165g=old: no boss, no lair, the old stone; a save made in either cave loads and walks out. Draw calls (printed).
// SHOTS=dir writes play-camera pictures there. SERVE=1 answers this checkout. Automated runtime only (SwiftShader).
import { fileURLToPath } from 'node:url';
import { launch, open, menu, done, checker } from './lib/boot.mjs';
const HARNESS = fileURLToPath(new URL('./lib/player.js', import.meta.url));
const SHOTS = process.env.SHOTS || null;
const { check } = checker({ info: 'always' });
let { browser, page } = await launch();
const ev = (f, a) => page.evaluate(f, a);
const shot = async (name) => { if (!SHOTS) return; await ev(() => { document.querySelectorAll('.toast').forEach((q) => q.remove()); game.frame?.(1 / 30, true); }); await page.screenshot({ path: `${SHOTS}/b67-${name}.png` }); };
const PRO = () => { game.step(0.2); P.settle(); const s = game.room?.searches?.[0]; if (s) P.use(s.x, s.z); const e = game.room?.exits.find((x) => !x.room); if (e) P.through(e.x, e.z); P.settle(); game.flags.prologueDone = true; return { chapter: game.story.cur?.key }; };
const CH1 = () => { const G = game; P.settle(); if (G.room) { const e = G.room.exits.find((x) => !x.room); if (e) P.through(e.x, e.z); P.settle(); }
  Object.assign(G.flags, { prologueDone: true, intro: true, chapter: 1, chapterKey: 'project', c1_started: true, c1_radio: true, c1_task: true, c1_water: true, c1_veskGone: true, c1_plan: true });
  if (G.story.cur?.key !== 'project') { G.story.nextChapter(); P.settle(); }
  G.hero.hasBall = true;
  return { chapter: G.story.cur?.key }; };
const CH = () => { const G = game; P.settle();
  if (G.room) { const e = G.room.exits.find((x) => !x.room); if (e) P.through(e.x, e.z); P.settle(); }
  Object.assign(G.flags, { c1_done: true });
  G.hero.hasBall = true; for (let i = 0; i < 3 && !G.story.cur?.toShell; i++) { G.story.nextChapter(); P.settle(); }
  Object.assign(G.flags, { c2_plan: true, c2_planBack: true, c2_okuOK: true, c2_cog: true, c2_cyl: true, c2_key: true, c2_broadcast: true, c2_shield: true, c2_veskDown: true });
  G.story.cur.toShell(); P.settle(); G.step(1.5); P.settle();
  return { chapter: G.story.cur?.key }; };
const HELP = () => {
  const G = game, S = G.story, L = S.l165g, r2 = (v) => +v.toFixed(2);
  window.SAID = [];
  for (const M of [L, S.l165]) { const f0 = M.chain.bind(M); M.chain = (a, ...r) => { window.SAID.push(...a.map((q) => q[1])); return f0(a, ...r); }; }
  const CV = { spidercave: { OX: 8.4, OZ: 18.45, start: [-10.2, -69.8], path: [[-10.6, -77.4], [-9.2, -78.4]], region: 'citadel' },
    monsterroom: { OX: 14.9, OZ: 18.4, start: [20.0, -96.6], path: [[24.0, -96.7], [26.6, -96.9]], region: 'desert' } };
  const cv = () => CV[G.room?.id] || CV.spidercave;
  const W = (px, pz) => { const c = G.room.center, C = cv(); return { x: c.x + px - C.OX, z: c.z + pz - C.OZ }; };
  const loc = (p) => { const c = G.room?.center, C = cv(); if (!c) return null; return [r2(p.x - c.x + C.OX), r2(p.z - c.z + C.OZ)]; };
  const onFloor = () => { const h = G.hero, R = G.room; return !!R && G.onRoomFloor(R, { x: h.pos.x, z: h.pos.z }); };
  const keepHp = () => { G.hero.hp = G.hero.maxHp; G.hero.invuln = 0; };
  const step = (keep) => { if (keep) keepHp(); if (G.state === 'dialog') G.input.taps.add('KeyE'); G.step(1 / 30); };
  const play = (t, keep = true) => { for (let s = 0; s < t; s += 1 / 30) step(keep); };
  const E = () => L.E;
  window.LG = {
    W, loc, play, step, keepHp,
    // to the cave's mouth on its island, as a player walks there, and in by its door
    enter: (id) => {
      const C = CV[id];
      if (G.room) { const e = G.room.exits.find((x) => !x.room); if (e) P.through(e.x, e.z); P.settle(); }
      if (C.region === 'citadel') { if (G.room) G.exitRoom({ x: C.start[0], z: C.start[1], a: Math.PI }, true, true); else G.hero.pos.set(C.start[0], G.physics.groundAt(C.start[0], C.start[1], 60), C.start[1]); }
      else { G.regions.ensure('desert', 'test'); const o = G.rooms.desert.group.position; G.enterRoom('desert', { x: o.x + C.start[0], z: o.z + C.start[1], a: 0 }, true); }
      for (let i = 0; i < 80 && (G.trans || G.state !== 'play'); i++) G.step(0.1);
      P.settle();
      const o = C.region === 'citadel' ? { x: 0, z: 0 } : G.rooms.desert.group.position;
      for (const [x, z] of C.path) { P.go(o.x + x, o.z + z, { tol: 0.6, maxT: 40, fight: false }); P.settle(); }
      const e = P.enter(id); P.settle();
      return { r: e.r, room: G.room?.id, on: onFloor() };
    },
    out: () => { const e = G.room?.exits?.find((x) => !x.room); if (e) P.through(e.x, e.z); P.settle(); return { room: G.room?.id ?? P.here() }; },
    to: (key) => { for (let i = 0; i < 10 && S.cur?.key !== key; i++) { S.nextChapter(); P.settle(); } return { chapter: S.cur?.key }; },
    go: (px, pz, o = {}) => { const w = W(px, pz); const r = P.go(w.x, w.z, { tol: 0.45, fight: false, maxT: 30, ...o }); return { r: r.r, at: loc(G.hero.pos) }; },
    walk: (pts, o = {}) => pts.map(([x, z]) => LG.go(x, z, o)),
    st: () => { const e = E(), bar = document.querySelector('#bossbar');
      return { room: G.room?.id, chapter: S.cur?.key,
        E: e ? { state: e.state, hits: e.hits, listed: G.enemies.includes(e), present: e.present, alive: e.alive, at: loc(e.pos), y: r2(e.pos.y), lines: (e.lines || []).filter((m) => m.visible).length, feint: !!e.feint } : null,
        young: G.enemies.filter((q) => /^l165g_young/.test(q.id || '')).length,
        bar: !!bar && !bar.classList.contains('hidden'), f: LG.flags(), hp: G.hero.hp, speedK: G.hero.speedK ?? null, clovers: G.hero.clovers, coins: G.hero.coins }; },
    flags: () => Object.fromEntries(['l165_b_spider', 'l165_g1', 'l165_g2', 'l165_b_horn', 'l165_h1', 'l165_h2'].map((k) => [k, G.flags[k] ?? null])),
    // stepped until the boss is in `state` (his life kept full unless asked), at most t s
    // (the start of one: a state already under way when asked, its time partly gone, is waited out first)
    fresh: (state, t = 14, keep = true) => { for (let s = 0; s < 4 && E()?.state === state; s += 1 / 30) step(keep); return LG.until(state, t, keep); },
    until: (state, t = 12, keep = true) => { for (let s = 0; s < t; s += 1 / 30) { if (E()?.state === state) return true; if (!E()) return false; step(keep); } return E()?.state === state; },
    // a ball at it (the harness's throw: facing it, F), stepped until it lands or 1.2 s
    ball: () => { const e = E(), B = G.ball, h = G.hero, h0 = e.hits; P.face(e.pos.x, e.pos.z, 2.0); let taps = 0;
      const d0 = r2(Math.hypot(h.pos.x - e.pos.x, h.pos.z - e.pos.z)), st0 = e.state, met = [], bh = e.ballHit; let near = 99;
      e.ballHit = (b, p) => { const r = bh.call(e, b, p); met.push(e.state + ':' + r); return r; };
      try {
        for (; taps < 3; ) { taps++; P.tap('KeyF', 0.1); if (B.state !== 'idle' || h.combat.throwing) break; for (let w = 0; w < 0.3; w += 1 / 30) step(true); P.face(e.pos.x, e.pos.z, 0.3); }
        for (let s = 0; s < 1.2 && e.hits === h0; s += 1 / 30) { step(true); if (B.state !== 'idle') near = Math.min(near, Math.hypot(B.pos.x - e.pos.x, B.pos.z - e.pos.z)); }
      } finally { e.ballHit = bh; }
      return { hits: e.hits, state: e.state, taps, d0, st0, met, near: r2(near), bstate: B.state }; },
    // the game's own hit test at its body (a ball that reached it)
    direct: () => { const e = E(), p = e.pos.clone(); p.y += 0.6; const st = e.state, res = G.ballHitTest(p, { hits: new Set(), damage: 1 }); return { st, res: res?.result, hits: e.hits }; },
    toasts: () => (G.hud.toastLog || []).slice(-6),
    // the stone: the room's distinct stone materials (a map, vertex colours, flat shading), and the named calm ones
    stone: () => { const S0 = new Set(), names = new Set(); G.room.group.traverse((o) => { if (!o.isMesh) return; const m = o.material; if (m?.name) names.add(m.name); if (m?.map && m.vertexColors && m.flatShading) S0.add(m); });
      return { n: S0.size, names: [...names].filter((n) => /^r161m_calm/.test(n)).sort(), props: !!(G.room.group.getObjectByName('l165g_bag') || G.room.group.getObjectByName('l165g_jar')) }; },
    calls: () => { const R = G.renderer.renderer; let c = 0; for (let i = 0; i < 60; i++) { R.info.reset(); G.renderer.render(); c = R.info.render.calls; } return c; },
    offered: () => { const out = []; L.interactables((d, r, it) => out.push(it.label), () => 0); return out; },
    use: (what) => { window.SAID.length = 0; const C = G.room.id === 'spidercave' ? [9.4, 1.75, 9.4, 0.85] : [11.8, 1.6, 12.4, 0.8]; LG.go(C[0], C[1]); const w = W(C[2], C[3]); const u = P.use(w.x, w.z, { kind: 'l165g' }); P.settle(); return { r: u.r, label: u.target?.label, keys: window.SAID.slice() }; },
    // into a house by its door (as tests/life165.mjs: set down outside it, then the harness's own walk in)
    house: (rid, region) => {
      if (region !== 'citadel') G.regions?.ensure?.(region, 'test');
      const d = G.story.doors().find((q) => q.room === rid && (q.region || 'citadel') === region);
      if (!d) return { r: 'no door' };
      const free = (x, z) => { const y = G.physics.groundAt(x, z, 50); return !G.physics.blockedAt?.(x, z, y + 0.3, 0.4); };
      let at = null;
      for (const r of [2.6, 3.4, 2.0]) for (let i = 0; i < 8 && !at; i++) { const a = i * Math.PI / 4, x = d.x + Math.sin(a) * r, z = d.z + Math.cos(a) * r; if (free(x, z)) at = { x, z, a: a + Math.PI }; }
      if (!at) at = { x: d.x + 2.6, z: d.z, a: -Math.PI / 2 };
      if (region === 'citadel') { if (G.room) G.exitRoom(at, true, true); else P.go(at.x, at.z, { tol: 0.4 }); } else G.enterRoom(region, at, true);
      G.step(0.5); P.settle(); let e = P.enter(rid); P.settle();
      if (G.room?.id !== rid) { P.go(at.x, at.z, { tol: 0.4, fight: false }); P.settle(); e = P.enter(rid); P.settle(); }   // (the harness's walk in stuck once: set down again, once)
      return { r: e.r, room: G.room?.id };
    },
    // out of a ring as a player gets out of it with the keys he has (tank controls, no time to turn round first): away
    // from the mound, walking on if it is behind him, backing off if it is in front, steering as he goes
    backOut: (t = 2.2, until = 'out') => { const h = G.hero, e = E(), keys = G.input.keys, c = W(16.6, 9.65), nrm = (a) => Math.atan2(Math.sin(a), Math.cos(a));
      const away = Math.hypot(h.pos.x - e.pos.x, h.pos.z - e.pos.z) < 0.3 ? Math.atan2(c.x - h.pos.x, c.z - h.pos.z) : Math.atan2(h.pos.x - e.pos.x, h.pos.z - e.pos.z);
      const fwd = Math.abs(nrm(away - h.angle)) <= Math.PI / 2, want = fwd ? away : away + Math.PI;
      for (let s = 0; s < t && e.state !== until; s += 1 / 30) {
        const d = nrm(want - h.angle); keys.delete('ArrowLeft'); keys.delete('ArrowRight'); keys.add(fwd ? 'ArrowUp' : 'ArrowDown');
        if (Math.abs(d) > 0.1) keys.add(d > 0 ? 'ArrowLeft' : 'ArrowRight');
        step(false);
      }
      for (const k of ['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight']) keys.delete(k); step(false); },
    talk: (id) => { window.SAID.length = 0; const t = P.talk(id); P.settle(); return { r: t.r, keys: window.SAID.slice() }; },
    reload: () => { G.save(false); G.startContinue(); for (let i = 0; i < 900 && (G.trans || G.state !== 'play'); i++) { if (G.state === 'dialog') G.input.taps.add('KeyE'); G.step(1 / 30); } P.settle(); return { room: G.room?.id }; },
    loadInside: (id, px, pz) => {
      G.regions.ensure(id, 'test'); const c = G.regions.centreOf(id), C = CV[id];
      G.save(false); const s = JSON.parse(localStorage.getItem('lba3_save_v1')); s.room = id; s.hero.x = c.x + px - C.OX; s.hero.z = c.z + pz - C.OZ; delete s.hero.floor; localStorage.setItem('lba3_save_v1', JSON.stringify(s));
      G.startContinue(); for (let i = 0; i < 900 && (G.trans || G.state !== 'play'); i++) { if (G.state === 'dialog') G.input.taps.add('KeyE'); G.step(1 / 30); } P.settle();
      const r = { room: G.room?.id, on: onFloor(), enemy: G.enemies.some((e) => /^l165g/.test(e.def?.id || '')), stone: LG.stone() };
      const e = G.room?.exits?.find((x) => !x.room); if (e) P.through(e.x, e.z); P.settle();
      return { ...r, out: P.here() };
    },
    // a lost fight: his life held at 1 until the boss takes it
    lose: (px, pz) => { const h = G.hero; LG.go(px, pz); h.clovers = 0;
      for (let i = 0; i < 3600 && G.state !== 'gameover'; i++) { if (G.state === 'play' && !h.dead) { h.hp = Math.min(h.hp, 1); h.invuln = 0; } if (G.state === 'dialog') G.input.taps.add('KeyE'); G.step(1 / 30); }
      return { state: G.state }; },
  };
};
const boot = async (q) => { await open(page, '?nocine' + q); await menu(page, 'new'); const c = await ev(PRO); await ev(HELP); return c; };
const reboot = async () => {
  await page.waitForFunction(() => window.game && document.querySelector('#loading').classList.contains('hidden') && !window.game.preparing && window.game.state !== 'gameover', null, { timeout: 300000 });
  await ev(() => { game.testFreeze = true; });
  await page.addScriptTag({ path: HARNESS });
  await ev(() => { game.step(0.3); P.settle(); });
  await ev(HELP);
};
const retry = async () => { const reloaded = page.waitForEvent('load', { timeout: 300000 }); await page.click('#gameover [data-act="retry"]', { timeout: 60000 }); await reloaded; await reboot(); };
const DRAW = {};

// ---------------------------------------------------------------- on
let r = await boot('');
check('chapter 1, out of the house', r.chapter === 'well', r);
// chapter 1: the cave's mouth is open, the weaver not there yet; the stone
r = await ev(() => { const e = LG.enter('spidercave'); LG.play(1); return { e, st: LG.st(), stone: LG.stone() }; });
check('chapter 1: in the spider cave, no weaver yet', r.e.room === 'spidercave' && !r.st.E, r);
check('the spider cave: one stone family (its rock and its floor, two stone materials, the calm ones)', r.stone.n === 2 && r.stone.names.join() === 'r161m_calmfloor_s51,r161m_calmrock_s51' && r.stone.props, r.stone);
DRAW.s51_door_ch1 = await ev(() => LG.calls());
await ev(() => LG.out());
r = await ev(CH1);
check('chapter 2 (project)', r.chapter === 'project', r);

// ---------------------------------------------------------------- B6
r = await ev(() => { const e = LG.enter('spidercave'); LG.play(1); return { e, st: LG.st(), off: LG.offered() }; });
check('chapter 2: the old weaver on its shelf in its web funnel (out of his reach), no bar', r.st.E?.state === 'nest' && r.st.E.listed && r.st.E.y > 1.9 && r.st.E.at[1] < 12.6 && !r.st.bar, r);
DRAW.s51_door_nest = await ev(() => LG.calls());
await shot('nest');
r = await ev(() => { const a = LG.direct(); return { a, toasts: LG.toasts() }; });
check('a ball at it on its shelf: fended off, no hit', r.a.res === 'blocked' && r.a.hits === 0, r);
r = await ev(() => { window.SAID.length = 0; const w = LG.walk([[6.0, 28.0], [8.4, 21.0]]); LG.play(2.5); return { w, st: LG.st(), keys: window.SAID.slice() }; });
check('up the gallery: it drops off its shelf and comes ("That\'s not a web…"), the boss bar', ['chase', 'aim', 'spit', 'reel'].includes(r.st.E?.state) && r.st.E.y < 1.5 && r.keys.includes('l165g_tw_spider') && r.st.bar, r);
DRAW.s51_fight = await ev(() => LG.calls());
// the tell: the pale line from it to him, following him; standing on it once it holds: a point and the web
if (SHOTS) { await ev(() => { LG.until('aim', 12); LG.play(0.3); }); await shot('tell'); }
r = await ev(() => { const e = game.story.l165g.E, h = game.hero; if (!LG.fresh('aim', 12)) return { r: 'no aim', st: LG.st() };
  LG.play(0.3); const a = Math.atan2(h.pos.x - e.pos.x, h.pos.z - e.pos.z), diff = Math.abs(((e.aim - a + 3 * Math.PI) % (2 * Math.PI)) - Math.PI);
  const lines = LG.st().E.lines; h.hp = h.maxHp; h.invuln = 0; const hp0 = h.hp;
  for (let s = 0; s < 1.8 && e.state !== 'reel'; s += 1 / 30) LG.step(false);
  return { diff: +diff.toFixed(2), lines, lost: hp0 - h.hp, sk: h.speedK ?? null, st: e.state }; });
check('its tell: the pale line runs from it to him, following him', r.lines === 1 && r.diff < 0.35, r);
check('standing on the line once it holds: the strand costs a life point, and the web slows him', r.lost === 1 && r.sk === 0.45 && r.st === 'reel', r);
await shot('reel');
r = await ev(() => { LG.play(2.2); return { sk: game.hero.speedK ?? null, toasts: LG.toasts() }; });
check('…the web comes off his boots after a moment', r.sk === null && r.toasts.some((q) => /Web on your boots/.test(q)), r);
// stepping off the line once it holds: nothing
r = await ev(() => { const G = game, e = G.story.l165g.E, h = G.hero, I = G.input, out = [];
  for (let k = 0; k < 2; k++) {
    LG.go(8.4, 20.5); if (!LG.fresh('aim', 14)) { out.push({ r: 'no aim' }); continue; }
    const a = Math.atan2(h.pos.x - e.pos.x, h.pos.z - e.pos.z), s = k ? 1 : -1, px = h.pos.x + Math.cos(a) * s * 3, pz = h.pos.z - Math.sin(a) * s * 3;
    P.face(px, pz, 0.7); LG.keepHp(); const hp0 = h.hp;
    const tell = 1.3 - 0.5; for (let t = 0; t < 1.2 && e.stateT < tell && e.state === 'aim'; t += 1 / 30) LG.step(false);
    const why = [], dm = h.damage, nOf = () => { const dx = h.pos.x - e.pos.x, dz = h.pos.z - e.pos.z; return +Math.abs(dx * Math.cos(e.aim) - dz * Math.sin(e.aim)).toFixed(2); };
    h.damage = function (...q) { why.push({ by: (new Error().stack || '').split('\n').slice(2, 4).map((l) => l.trim().replace(/\(.*\//, '(')).join(' < '), st: e.state, t: +e.stateT.toFixed(2), n: nOf() }); return dm.apply(this, q); };
    const lock = { st: e.state, t: +e.stateT.toFixed(2), n: nOf() };
    try { I.keys.add('ArrowUp'); for (let t = 0; t < 1.0 && e.state !== 'reel'; t += 1 / 30) LG.step(false); I.keys.delete('ArrowUp'); LG.step(false); } finally { h.damage = dm; }
    out.push({ lost: hp0 - h.hp, st: e.state, lock, end: nOf(), why });
  }
  return out; });
check('stepping off the line once it holds: no life lost', r.every((q) => q.lost === 0), r);
// a ball outside its reel: knocked away; in its reel: one counts, a second in the same reel does not
r = await ev(() => { const e = game.story.l165g.E; LG.until('chase', 6); const a = LG.direct(); const t = LG.toasts();
  if (!LG.until('reel', 14)) return { a, r: 'no reel' };
  const b = LG.direct(), c = LG.direct(); return { a, b, c, t, hits: e.hits }; });
check('a ball outside its reel: knocked away by its forelegs (no hit, told once)', r.a.st === 'chase' && r.a.res === 'blocked' && r.t.some((q) => /forelegs/.test(q)), r);
check('in its reel: one ball counts, a second in the same reel does not', r.b?.res === 'hit' && r.c?.res === 'blocked' && r.hits === 1, r);
// a played throw in its reel
// (a played throw: up to three reels, as a player who misses one tries the next)
r = await ev(() => { const e = game.story.l165g.E, tries = []; for (let k = 0; k < 3 && e.hits < 2; k++) { LG.go(8.4, 21.5); if (!LG.until('reel', 16)) { tries.push('no reel'); continue; } tries.push(LG.ball()); } return { hits: e.hits, tries }; });
check('a thrown ball in its reel (the harness\'s F): counts', r.hits === 2, r);
r = await ev(() => { LG.play(1.5); return LG.st(); });
check('from the second hit: its two young out of the old husks ("It brought the family."), quicker', r.young === 2, r);
r = await ev(() => window.SAID.includes('l165g_tw_young'));
check('…the line said', r === true, r);
// walked out: back onto its shelf, the bar gone; back in: it comes again
r = await ev(() => { LG.go(5.8, 31.0, { maxT: 40 }); LG.play(1); let n = 0; for (; n < 360 && game.story.l165g.E?.state !== 'nest'; n++) LG.step(true); const a = LG.st(); LG.walk([[8.4, 21.0]]); LG.play(2.5); return { a, b: LG.st() }; });
check('walked out to the entrance chamber: it goes back up onto its shelf, the bar gone', r.a.E?.state === 'nest' && r.a.E.y > 1.9 && !r.a.bar, r.a);
check('…back up the gallery: it comes again (hits kept for the visit)', ['chase', 'aim', 'spit', 'reel', 'hop'].includes(r.b.E?.state) && r.b.E.hits === 2, r.b);
// a save made mid-fight: it loads with the weaver on its shelf, no young, nothing beaten
r = await ev(() => { LG.reload(); LG.play(0.5); return LG.st(); });
check('a save made mid-fight loads with the weaver on its shelf, 0 hits, no young, nothing beaten', r.room === 'spidercave' && r.E?.state === 'nest' && r.E.hits === 0 && r.young === 0 && !r.f.l165_b_spider, r);
// a lost fight: Game Over → Retry
// (the reload above saved where he stood; a player comes back in by the door, which autosaves there)
await ev(() => { LG.out(); LG.enter('spidercave'); LG.play(0.5); });
r = await ev(() => LG.lose(8.4, 20.5));
check('B6 lost: Game Over', r.state === 'gameover', r);
if (r.state === 'gameover') await retry(); else { console.log('(no Game Over: Retry skipped)'); }
r = await ev(() => { LG.play(1); return { ...LG.st(), max: game.hero.maxHp, at: LG.loc(game.hero.pos) }; });
check('Retry: at the cave\'s door, the weaver on its shelf, his life full, nothing beaten, no web', r.room === 'spidercave' && r.at[1] > 33 && r.E?.state === 'nest' && r.E.hits === 0 && r.hp === r.max && !r.f.l165_b_spider && r.speedK === null, r);
// the webbed satchel before it is beaten (the weaver back on its shelf meanwhile)
r = await ev(() => { LG.walk([[13.6, 26.0], [13.8, 13.2], [13.8, 9.6]], { run: true }); LG.play(3); return LG.use('bag'); });
check('the satchel before it is beaten: webbed to the rock ("Not while its owner…"), no reward', r.label === 'p_l165g_web' && r.keys.includes('l165g_tw_webbed'), r);
r = await ev(() => LG.flags());
check('…nothing given', !r.l165_g1, r);
// the fight to its end: off each line once it holds, a ball in each reel
r = await ev(() => { const G = game, L = G.story.l165g, h = G.hero, I = G.input, log = []; let fan = 0;
  LG.walk([[13.8, 13.6], [8.4, 20.5]]);
  for (let k = 0; k < 20 && L.E?.alive && !G.flags.l165_b_spider; k++) {
    const e = L.E; LG.go(8.4 + (k % 2 ? 2 : -2), 20.5);
    if (!LG.until('aim', 14)) { log.push('no aim ' + e.state); continue; }
    fan = Math.max(fan, LG.st().E.lines);
    const a = Math.atan2(h.pos.x - e.pos.x, h.pos.z - e.pos.z), s = k % 2 ? 1 : -1;
    P.face(h.pos.x + Math.cos(a) * s * 3, h.pos.z - Math.sin(a) * s * 3, 0.5);
    for (let t = 0; t < 1.6 && e.state === 'aim' && e.stateT < (e.hits >= 2 ? 1.1 : 1.3) - 0.5; t += 1 / 30) { LG.step(true); fan = Math.max(fan, LG.st().E.lines); }
    I.keys.add('ArrowUp'); for (let t = 0; t < 1.0 && e.state !== 'reel'; t += 1 / 30) LG.step(true); I.keys.delete('ArrowUp');
    if (e.state !== 'reel') { log.push('no reel'); continue; }
    const b = LG.ball(); log.push(b.hits);
  }
  LG.play(1.5);
  return { log, fan, st: LG.st(), said: window.SAID.slice(-6) }; });
check('from the fourth hit: three lines in a fan', r.fan === 3, { fan: r.fan, log: r.log });
check('six hits: beaten (l165_b_spider), on its back; "That clears the cave."; its young gone', r.st.f.l165_b_spider === true && r.st.E && !r.st.E.alive && r.said.includes('l165g_tw_spider_won') && r.st.young === 0 && !r.st.bar, r);
await shot('beaten');
r = await ev(() => { const c0 = game.hero.coins, k0 = game.hero.clovers; LG.walk([[13.8, 13.2], [13.8, 9.6]]); const u = LG.use('bag'); LG.play(1); return { u, coins: game.hero.coins - c0, clovers: game.hero.clovers - k0, f: LG.flags(), off: LG.offered() }; });
check('the satchel after it: "A Project satchel. \'SB 7\'…", a clover leaf and 15 kashes (l165_g1), then gone', r.u.label === 'p_l165g_bag' && r.u.keys.includes('l165g_tw_bag') && r.coins >= 15 && r.clovers === 1 && r.f.l165_g1 === true && !r.off.length, r);
r = await ev(() => { LG.out(); const e = LG.enter('spidercave'); LG.play(1); return { e, st: LG.st() }; });
check('the cave again: no weaver, no bar', r.st.room === 'spidercave' && !r.st.E && !r.st.bar, r);
r = await ev(() => { LG.out(); const h = LG.house('nbrhouse', 'citadel'); const a = LG.talk('hedda'), b = LG.talk('hedda'); return { h, a, b, f: LG.flags() }; });
check('Hedda, once: "The hole on the headland?…" (l165_g2)', r.a.keys.includes('l165g_hedda') && !r.b.keys.includes('l165g_hedda') && r.f.l165_g2 === true, r);

// ---------------------------------------------------------------- B7 (chapter 4)
r = await ev(CH);
check('chapter 4 (dig)', r.chapter === 'dig', r);
r = await ev(() => { const e = LG.enter('monsterroom'); LG.play(1); return { e, st: LG.st(), stone: LG.stone() }; });
check('the monster room: one stone family (its rock, its floor; the statue of its rock; two stone materials, the calm ones)', r.stone.n === 2 && r.stone.names.join() === 'r161m_calmfloor_s184,r161m_calmrock_s184,r161m_calmsand' && r.stone.props, r.stone);
check('chapter 4: the sand-horn in its crater in the cavern, no bar', r.e.room === 'monsterroom' && r.st.E?.state === 'nest' && r.st.E.at[1] > 19 && !r.st.bar, r);
DRAW.s184_door_nest = await ev(() => LG.calls());
await shot('crater');
r = await ev(() => { window.SAID.length = 0; LG.walk([[24.0, 30.0], [22.0, 21.0], [22.0, 15.8], [16.6, 9.65]]); LG.play(2.0); return { st: LG.st(), keys: window.SAID.slice() }; });
check('up into the monster room: it comes up there as a mound that hunts him ("The statue\'s got a living cousin."), the bar', ['hunt', 'rise', 'burst', 'out'].includes(r.st.E?.state) && r.st.E.at[1] < 17 && r.keys.includes('l165g_tw_horn') && r.st.bar, r);
DRAW.s184_fight = await ev(() => LG.calls());
r = await ev(() => { LG.until('hunt', 8); return { a: LG.direct(), t: LG.toasts() }; });
check('a ball on the mound: it hits sand (no hit, told once)', r.a.st === 'hunt' && r.a.res === 'immune' && r.a.hits === 0 && r.t.some((q) => /only hits sand/.test(q)), r);
// standing in its ring: 2; its head out: one ball counts
if (SHOTS) { await ev(() => { LG.go(16.6, 9.65); LG.until('rise', 12); LG.play(0.7); }); await shot('ring'); }
r = await ev(() => { const e = game.story.l165g.E, h = game.hero; LG.go(16.6, 9.65); if (!LG.until('rise', 12)) return { r: 'no rise', st: LG.st() };
  LG.keepHp(); const hp0 = h.hp; for (let s = 0; s < 1.6 && e.state !== 'out'; s += 1 / 30) LG.step(false); const lost = hp0 - h.hp;
  LG.play(0.6); const b = e.state === 'out' ? LG.direct() : null, c = e.state === 'out' ? LG.direct() : null; return { lost, b, c, hits: e.hits }; });
check('standing in its ring: it bursts up under him, 2 life points', r.lost === 2, r);
check('its head out of the hole: one ball counts, a second does not', r.b?.res === 'hit' && r.c?.res === 'immune' && r.hits === 1, r);
await shot('out');
// out of its ring once it rises: nothing
// (and a played throw at its head: up to three rises, as a player who misses one tries the next)
r = await ev(() => { const G = game, e = G.story.l165g.E, h = G.hero, I = G.input, tries = []; let lost = null;
  for (let k = 0; k < 3 && e.hits < 2; k++) {
    LG.until('hunt', 8); LG.go(14.0, 8.0); if (!LG.until('rise', 12)) { tries.push('no rise ' + e.state); continue; }
    LG.keepHp(); const hp0 = h.hp; LG.backOut(2.4, 'out');
    if (lost === null) lost = hp0 - h.hp;
    tries.push(e.state === 'out' ? LG.ball() : 'no out ' + e.state);
  }
  return { lost, hits: e.hits, tries }; });
check('out of its ring as it rises: no life lost', r.lost === 0, r);
check('a thrown ball at its head (the harness\'s F): counts', r.hits === 2, r);
// the second phase: a feint (a smaller ring), then the real rise
r = await ev(() => { const e = game.story.l165g.E, seq = []; let last = ''; LG.until('hunt', 6);
  for (let s = 0; s < 14 && seq.filter((q) => q === 'out').length < 1; s += 1 / 30) { LG.step(true); const k = e.state + (e.state === 'rise' && e.feint ? ':feint' : ''); if (k !== last) { seq.push(k); last = k; } }
  return { seq, said: window.SAID.includes('l165g_tw_twice') }; });
check('from the second hit: a feint first ("It\'s coming up twice now."), then the real rise and its opening', r.seq.includes('rise:feint') && r.seq.indexOf('rise:feint') < r.seq.lastIndexOf('rise') && r.seq.includes('out') && r.said, r);
// walked down into the cavern: back to its crater
r = await ev(() => { const w = LG.walk([[22.0, 15.8], [22.0, 21.5]]); let n = 0; for (; n < 300 && game.story.l165g.E?.state !== 'nest'; n++) LG.step(true); const a = { ...LG.st(), w }; LG.walk([[22.0, 15.8], [16.6, 9.65]]); LG.play(2); return { a, b: LG.st() }; });
check('walked down into the cavern: it goes back to its crater, the bar gone', r.a.E?.state === 'nest' && !r.a.bar, r.a);
check('…back up: it comes again (hits kept for the visit)', ['tunnel', 'hunt', 'rise', 'burst', 'out'].includes(r.b.E?.state) && r.b.E.hits === 2, r.b);
// a lost fight: Game Over → Retry
r = await ev(() => LG.lose(16.6, 9.65));
check('B7 lost: Game Over', r.state === 'gameover', r);
if (r.state === 'gameover') await retry(); else { console.log('(no Game Over: Retry skipped)'); }
r = await ev(() => { LG.play(1); return { ...LG.st(), max: game.hero.maxHp, at: LG.loc(game.hero.pos) }; });
check('Retry: at the monster room\'s door, the sand-horn in its crater, his life full, nothing beaten', r.room === 'monsterroom' && r.at[1] > 33 && r.E?.state === 'nest' && r.E.hits === 0 && r.hp === r.max && !r.f.l165_b_horn, r);
// the fight to its end: out of each ring, a ball at each head
r = await ev(() => { const G = game, L = G.story.l165g, h = G.hero, I = G.input, log = [];
  LG.walk([[24.0, 30.0], [22.0, 21.0], [22.0, 15.8], [16.6, 9.65]]);
  for (let k = 0; k < 24 && L.E?.alive && !G.flags.l165_b_horn; k++) {
    const e = L.E; if (e.state === 'nest' || e.state === 'home') LG.go(16.6, 9.65);
    if (!LG.until('rise', 14)) { log.push('no rise ' + e.state); continue; }
    LG.backOut(1.6, 'burst'); LG.keepHp();
    for (let t = 0; t < 0.6 && e.state !== 'out' && e.state !== 'rise'; t += 1 / 30) LG.step(true);
    if (e.state !== 'out') { log.push(e.state); continue; }
    log.push(LG.ball().hits);
  }
  LG.play(3);
  return { log, st: LG.st(), said: window.SAID.slice(-6) }; });
check('four hits: beaten (l165_b_horn), it sinks for good ("And stay down there.")', r.st.f.l165_b_horn === true && r.st.E && !r.st.E.alive && r.st.E.state === 'gone' && r.said.includes('l165g_tw_horn_won') && !r.st.bar, r);
r = await ev(() => { const c0 = game.hero.coins, k0 = game.hero.clovers; const u = LG.use('jar'); LG.play(1); return { u, coins: game.hero.coins - c0, clovers: game.hero.clovers - k0, f: LG.flags(), off: LG.offered() }; });
check('the jar after it: a clover leaf and 15 kashes (l165_h1), then gone', r.u.label === 'p_l165g_jar' && r.u.keys.includes('l165g_tw_jar') && r.coins >= 15 && r.clovers === 1 && r.f.l165_h1 === true && !r.off.length, r);
r = await ev(() => { LG.out(); const h = LG.house('ih_hacienda', 'desert'); const a = LG.talk('ih_hacowner'), b = LG.talk('ih_hacowner'); return { h, a, b, f: LG.flags() }; });
check('the Hacienda\'s owner, once: "My bottles stopped rattling…" (l165_h2)', r.a.keys.includes('l165g_owner') && !r.b.keys.includes('l165g_owner') && r.f.l165_h2 === true, r);
r = await ev(() => { game.save(false); const s = JSON.parse(localStorage.getItem('lba3_save_v1')); return { f: Object.fromEntries(Object.entries(s.flags).filter(([k]) => /^l165_(b_spider|b_horn|g\d|h\d)/.test(k))), killed: (s.killed || []).filter((k) => /l165g/.test(k)), sk: 'speedK' in (s.hero || {}) }; });
check('the save holds only l165_b_spider, l165_g1, l165_g2, l165_b_horn, l165_h1, l165_h2 of it, no killed entry, no web', Object.keys(r.f).sort().join() === 'l165_b_horn,l165_b_spider,l165_g1,l165_g2,l165_h1,l165_h2' && r.killed.length === 0 && !r.sk, r);
await browser.close();

// ---------------------------------------------------------------- ?life165g=old
({ browser, page } = await launch());
await boot('&life165g=old');
await ev(CH1);
await ev(CH);
r = await ev(() => { const a = LG.enter('spidercave'); LG.walk([[8.4, 21.0]]); LG.play(2); return { a, st: LG.st(), stone: LG.stone(), on: game.story.l165g.on }; });
check('?life165g=old: chapter 4, the spider cave: no weaver, no lair, the old stone', !r.on && r.st.room === 'spidercave' && !r.st.E && !r.stone.props && !r.stone.names.length && r.stone.n === 2, r);
DRAW.s51_old = await ev(() => { LG.go(5.8, 34.6); LG.play(1); return LG.calls(); });
r = await ev(() => { LG.out(); const a = LG.enter('monsterroom'); LG.walk([[24.0, 30.0], [22.0, 21.0], [22.0, 15.8], [16.6, 9.65]]); LG.play(2); return { a, st: LG.st(), stone: LG.stone() }; });
check('?life165g=old: the monster room: no sand-horn, no lair, the old stone (the statue its own)', r.st.room === 'monsterroom' && !r.st.E && !r.stone.props && !r.stone.names.length && r.stone.n === 3, r);
r = await ev(() => LG.loadInside('spidercave', 8.4, 20.0));
check('?life165g=old: a save made in the spider cave loads on its floor, and its door lets him out', r.room === 'spidercave' && r.on && !r.enemy && r.out === 'citadel', r);
r = await ev(() => LG.loadInside('monsterroom', 16.6, 9.65));
check('?life165g=old: a save made in the monster room loads on its floor, and its door lets him out', r.room === 'monsterroom' && r.on && !r.enemy && r.out === 'desert', r);
await browser.close();
console.log('draw calls (60 renders, the last counted):', JSON.stringify(DRAW));
done();
