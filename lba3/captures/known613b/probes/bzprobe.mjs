// probe: zeelich-life's step "Bzizz: that was a flue?" (after the roof shove), P.talk('zbee1') from where the suite's
// roof walk leaves him, with Bzizz's flight in each state; many trials in one boot
const ROOT = new URL('../../../tests/', import.meta.url).pathname;
const { launch, open, menu } = await import(ROOT + 'lib/boot.mjs');
const QS = process.env.QS || '';
const { browser, page } = await launch();
const ev = (f, a) => page.evaluate(f, a);
await open(page, '?nocine' + QS); await menu(page, 'new');
await ev(() => { P.settle(); Object.assign(game.flags, { prologueDone: true, intro: true, chapter: 1, chapterKey: 'project', c1_started: true, c1_done: true, c1_radio: true, c1_veskGone: true, c1_plan: true }); game.hero.hasBall = true; game.story.nextChapter(); P.settle(); });
await ev(() => { if (!window._said) { window._said = []; const sv = game.say; game.say = function (n, lines, ...a) { window._said.push(...lines); return sv.call(this, n, lines, ...a); }; } });
await ev(() => { const n = P.npc('zbee1'), p = n.pos; let y = p.y; window._bzlog = [];
  Object.defineProperty(p, 'y', { configurable: true, get() { return y; }, set(v) { if ((v < 0) !== (y < 0) || Math.abs(v - y) > 3) window._bzlog.push({ t: +game.time.toFixed(2), from: +y.toFixed(2), to: +v.toFixed(2), st: game.story.zlife.bz?.st, state: game.state, hero: [game.hero.pos.x, game.hero.pos.y, game.hero.pos.z].map((q) => +q.toFixed(2)), stack: new Error().stack.split('\n').slice(2, 7).map((l) => l.trim().replace(/https?:\/\/[^/]+\//, '')) }); y = v; } }); });
await ev(() => { const n = P.npc('zbee1'); let v = n.pinY; window._pinLog = []; Object.defineProperty(n, 'pinY', { configurable: true, get() { return v; }, set(q) { if ((q == null) !== (v == null)) window._pinLog.push({ t: +game.time.toFixed(2), to: q, state: game.state, st: game.story.zlife.bz?.st, stack: new Error().stack.split('\n').slice(2, 8).map((l) => l.trim().replace(/https?:\/\/[^/]+\//, '')) }); v = q; } }); });
if (process.env.PRE) await ev((pre) => { const g = game, Z = g.story.zlife, n = P.npc('zbee1'), W = Z.L.watch;
  const ux = W.use.x - W.flue.x, uz = W.use.z - W.flue.z, l = Math.hypot(ux, uz) || 1, c = W.crateAt?.() || W.flue, T = { x: W.flue.x + (ux / l) * 1.5, y: W.roofY, z: W.flue.z + (uz / l) * 1.5, a: Math.atan2(c.x - W.flue.x - (ux / l) * 1.5, c.z - W.flue.z - (uz / l) * 1.5) };
  if (pre === 'roof') { Z.bz = { st: 'roof', t: 300 }; n.pinY = T.y; n.pos.set(T.x, T.y, T.z); n.angle = T.a; n.sync?.(); }
  if (pre === 'down') { Z.bz = { st: 'roof', t: 0 }; n.pinY = T.y; n.pos.set(T.x, T.y, T.z); n.sync?.(); } }, process.env.PRE);
const a1 = await ev(() => { const w = game.rooms.zeelich.life.watch, h = game.hero, n = P.npc('zbee1'), Z = game.story.zlife; window._states = []; const sv = game.step.bind(game); let last = ''; game.step = (dt) => { const k = game.state + '/' + (Z.bz?.st ?? 'null') + '/' + (n.pinY ?? 'free'); if (k !== last) { window._states.push([+game.time.toFixed(2), k, +n.pos.y.toFixed(2)]); last = k; } return sv(dt); }; const r = P.use(w.flue.x, w.flue.z, { kind: 'zlshove', near: 0.9 }); P.wait(1.5); game.step = sv; return { r: r.r, crate: w.crate, bzY: +n.pos.y.toFixed(2), st: Z.bz?.st, states: window._states.slice(-30) }; });
const start = await ev(() => { const w = game.rooms.zeelich.life.watch, h = game.hero;
  for (const ang of [0, Math.PI / 2, Math.PI]) { P.go(w.use.x, w.use.z, { tol: 0.4, maxT: 10 }); h.angle = ang; P.holdFor(['ArrowUp'], 1.6); }
  P.go(w.use.x - 1.4, w.use.z + 0.6, { tol: 0.4, maxT: 10 }); h.angle = -Math.PI / 2; P.holdFor(['ArrowUp'], 1.6);
  const n = P.npc('zbee1'), B = game.story.zlife.bz;
  return { pos: [h.pos.x, h.pos.y, h.pos.z], a: h.angle, roofY: w.roofY, st: B?.st, t: B?.t, bz: [n.pos.x, n.pos.y, n.pos.z], home: w.bzizz }; });
console.log('a1', JSON.stringify(a1), 'start', JSON.stringify(start));
if (process.env.SIM) {
  const z = await ev(() => { const g = game, Z = g.story.zlife, n = P.npc('zbee1'), W = Z.L.watch, h = g.hero;
    // Twinsen on the roof; Bzizz landed on the roof, then the story's cast puts him back on his place (as Story.refreshCast
    // does when a region near him is built), his roof timer nearly out
    const ux = W.use.x - W.flue.x, uz = W.use.z - W.flue.z, l = Math.hypot(ux, uz) || 1, T = { x: W.flue.x + (ux / l) * 1.5, y: W.roofY, z: W.flue.z + (uz / l) * 1.5 };
    Z.bz = { st: 'roof', t: 0.5 }; n.pinY = T.y; n.pos.set(T.x, T.y, T.z); n.sync?.();
    n.placeAt({ x: W.bzizz.x, z: W.bzizz.z, a: W.bzizz.a });
    const placed = +n.pos.y.toFixed(2); let minY = Infinity;
    for (let i = 0; i < 60 * 4; i++) { g.step(1 / 60); minY = Math.min(minY, n.pos.y); }
    const out = { placed, minY: +minY.toFixed(2), y: +n.pos.y.toFixed(2), st: Z.bz?.st, street: +g.physics.groundAt(W.bzizz.x, W.bzizz.z, 30).toFixed(2) };
    // and talked to from the street beside him: his line
    window._said.length = 0; g.flags.zl_bzThanks = false;
    const x = W.bzizz.x + 3.5, zz = W.bzizz.z + 1; h.pos.set(x, g.physics.groundAt(x, zz, 30), zz); h.prevPos.copy(h.pos); h.resetMotion(); h.vy = 0; h.onGround = true;
    Z.bz.t = 999;
    const tk = P.talk('zbee1'); out.talk = tk.r; out.flue = window._said.some((q) => /That was a flue/.test(q)); out.yTalk = +n.pos.y.toFixed(2);
    return out; });
  console.log('SIM', JSON.stringify(z));
  await browser.close(); process.exit(0);
}
if (process.env.AFTERROOF) {
  const z = await ev(() => { const g = game, Z = g.story.zlife, n = P.npc('zbee1'), out = { before: { st: Z.bz?.st, pinY: n.pinY, y: +n.pos.y.toFixed(2) }, pinLog: window._pinLog };
    if (Z.bz) Z.bz.t = 0; for (let i = 0; i < 60 * 4; i++) g.step(1 / 60);
    out.after = { st: Z.bz?.st, pinY: n.pinY, y: +n.pos.y.toFixed(2), x: +n.pos.x.toFixed(2), z: +n.pos.z.toFixed(2) }; return out; });
  console.log('AFTERROOF', JSON.stringify(z));
  await browser.close(); process.exit(0);
}
console.log('BZLOG', JSON.stringify(await ev(() => window._bzlog), null, 1));
if (process.env.ONLYLOG) { await browser.close(); process.exit(0); }
if (process.env.CYCLES) {
  const cyc = await ev((start) => {
    const g = game, Z = g.story.zlife, n = P.npc('zbee1'), W = Z.L.watch, h = g.hero, out = [];
    const spots = [start.pos, [W.use.x, W.roofY, W.use.z], [W.flue.x + 0.8, W.roofY, W.flue.z + 0.8], [W.stairMid.x, null, W.stairMid.z], [W.bzizz.x + 6, null, W.bzizz.z + 2], [W.hatch.x, null, W.hatch.z + 1.0]];
    for (const [si, sp] of spots.entries()) for (let rep = 0; rep < 3; rep++) {
      const y = sp[1] ?? g.physics.groundAt(sp[0], sp[2], 30);
      h.pos.set(sp[0], y + 0.05, sp[2]); h.prevPos.copy(h.pos); h.resetMotion(); h.vy = 0; h.onGround = true;
      Z.bzHome(); n.pos.y = g.physics.groundAt(W.bzizz.x, W.bzizz.z, 7); Z.bz = { st: 'ground', t: 0.2 + rep * 0.7 };
      window._bzlog.length = 0;
      let minY = Infinity, sts = new Set();
      for (let i = 0; i < 60 * 45; i++) { g.step(1 / 60); minY = Math.min(minY, n.pos.y); sts.add(Z.bz?.st); }
      out.push({ si, rep, minY: +minY.toFixed(2), sts: [...sts], log: window._bzlog.slice(0, 3), heroY: +h.pos.y.toFixed(2) });
    }
    return out;
  }, start);
  for (const c of cyc) console.log('CYC', JSON.stringify(c));
  await browser.close(); process.exit(0);
}
const CASES = [['natural', null], ['ground', { st: 'ground', t: 20 }], ['ground-due', { st: 'ground', t: 0.01 }], ['up.3', { st: 'up', k: 0.3 }], ['up.8', { st: 'up', k: 0.8 }], ['roof', { st: 'roof', t: 12 }], ['roof-leaving1', { st: 'roof', t: 1 }], ['roof-leaving3', { st: 'roof', t: 3 }], ['roof-leaving6', { st: 'roof', t: 6 }], ['down.3', { st: 'down', k: 0.3 }], ['down.8', { st: 'down', k: 0.8 }]];
const REP = +(process.env.REP || 2);
const res = [];
for (let rep = 0; rep < REP; rep++) for (const [name, spec] of CASES) {
  const r = await ev(([spec, start]) => {
    const g = game, Z = g.story.zlife, n = P.npc('zbee1'), W = Z.L.watch, h = g.hero, f = g.flags;
    f.zl_bzThanks = false; window._said.length = 0; P.settle();
    h.pos.set(...start.pos); h.prevPos.copy(h.pos); h.angle = start.a; h.resetMotion(); h.vy = 0; h.onGround = true;
    Z.bzHome(); g.step(0.05);
    if (spec) {
      // put his flight in that state (as stepBzizz sets it)
      const roofAt = () => { const ux = W.use.x - W.flue.x, uz = W.use.z - W.flue.z, l = Math.hypot(ux, uz) || 1, c = W.crateAt?.() || W.flue; return { x: W.flue.x + (ux / l) * 1.5, y: W.roofY, z: W.flue.z + (uz / l) * 1.5, a: Math.atan2(c.x - W.flue.x - (ux / l) * 1.5, c.z - W.flue.z - (uz / l) * 1.5) }; };
      const home = { x: W.bzizz.x, y: g.physics.groundAt(W.bzizz.x, W.bzizz.z, W.roofY - 1), z: W.bzizz.z, a: W.bzizz.a };
      const B = Z.bz = { st: 'ground', t: 10 };
      if (spec.st === 'ground') { B.t = spec.t; }
      else if (spec.st === 'up') { B.st = 'up'; B.from = home; B.to = roofAt(); B.k = spec.k; B.dur = 2.6; }
      else if (spec.st === 'roof') { const T = roofAt(); B.st = 'roof'; B.t = spec.t; n.pinY = T.y; n.pos.set(T.x, T.y, T.z); n.angle = T.a; n.sync?.(); }
      else if (spec.st === 'down') { B.st = 'down'; B.from = roofAt(); B.to = home; B.k = spec.k; B.dur = 2.4; }
      g.step(0.02);
    } else { g.step(Math.random() * 25); }
    const B = Z.bz, pre = { st: B?.st, t: B?.t != null ? +B.t.toFixed(1) : null, k: B?.k != null ? +B.k.toFixed(2) : null, bz: [n.pos.x, n.pos.y, n.pos.z].map((v) => +v.toFixed(2)), hero: [h.pos.x, h.pos.y, h.pos.z].map((v) => +v.toFixed(2)) };
    const t0 = P.trace.length;
    const tk = P.talk('zbee1');
    const lines = window._said.slice();
    return { pre, r: tk.r, to: tk.to, state: tk.state, flue: lines.some((l) => /That was a flue/.test(l)), lines: lines.slice(0, 4), heroAfter: [h.pos.x, h.pos.y, h.pos.z].map((v) => +v.toFixed(2)), bzAfter: [n.pos.x, n.pos.y, n.pos.z].map((v) => +v.toFixed(2)), stAfter: Z.bz?.st, trace: P.trace.slice(t0).slice(-6) };
  }, [spec, start]);
  res.push({ name, ...r });
  console.log(`${r.flue ? 'ok  ' : 'MISS'} ${name} ${JSON.stringify(r)}`);
}
console.log('misses', res.filter((r) => !r.flue).length, 'of', res.length);
await browser.close();
