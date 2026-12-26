// PX-612 (docs/lba-maturity/PX-AUDIT-612.md #1, #5): chapter 8's guidance and Pippa's stall, by the harness.
//   MODE=probe   the places chapter 8 sends him (doors, people, the pump, the stall, the ring), printed
//   MODE=shots   captures at deviceScaleFactor 1 under captures/px612/<TAG>-*.png (TAG=before|after; QUERY=px612=old)
//   MODE=route   a star-follower from the chapter's start (fixture FX, default base-11; FX=base-11-relay for the control
//                room and the ship): at each step it reads the objective and story.markers(), walks to that step's own
//                star (by its label: the town's errands show together) with the planner, then does the step there;
//                per step: the star shown or not, the walk's game time, the step done. FAIL: a step with no star, or a
//                step not done. With QUERY=px612=old the stars missing before show as FAIL.
//   MODE=door, cols, pumpdbg   the colliders round his front door / round AT=x,z, the pump's meshes (diagnostics)
// Evidence: automated runtime only (SwiftShader).
import { launch, open, checker } from './lib/boot.mjs';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
const HERE = path.dirname(fileURLToPath(import.meta.url));
const MODE = process.env.MODE || 'probe', TAG = process.env.TAG || 'shot', FX = process.env.FX || 'base-11';
const OUT = path.join(HERE, '../captures/px612');
const { check, done } = checker({ info: 'always' });
const fixtureSave = (name) => JSON.parse(fs.readFileSync(path.join(HERE, 'fixtures/campaign', name + '.save.json'), 'utf8')).origins.flatMap((o) => o.localStorage).find((kv) => kv.name === 'lba3_save_v1').value;

const { browser, page } = await launch({ width: 960, height: 540, scale: 1 });
const talks = [];
page.on('console', (m) => { if (/^\[talk\]/.test(m.text())) talks.push(m.text()); });
await open(page, '?nocine' + (process.env.QUERY ? '&' + process.env.QUERY : ''));   // (QUERY=px612=old: the game before PX-612)
const ev = (f, a) => page.evaluate(f, a);
await ev((v) => localStorage.setItem('lba3_save_v1', v), fixtureSave(FX));
const loaded = await ev(async () => {
  const G = game; G.testFreeze = false; G.startContinue();
  const t0 = performance.now();
  while ((G._loadingAreas || G.state !== 'play' || G.trans) && performance.now() - t0 < 400000) {
    await new Promise((r) => setTimeout(r, 200));
    if (G.state === 'dialog' && !G._loadingAreas && !G.trans) G.input.taps.add('KeyE');
  }
  G.testFreeze = true; G.step(0.2); P.settle();
  return { key: G.flags.chapterKey, room: G.room?.id ?? 'citadel', state: G.state };
});
console.log('loaded', JSON.stringify(loaded));

if (MODE === 'cols') {
  // (AT=x,z: the colliders and the people within 3 m of a spot, as built here)
  const [ax, az] = (process.env.AT || '-37.57,-8.42').split(',').map(Number);
  const r = await ev(({ ax, az }) => {
    const G = game, r2 = (v) => +v.toFixed(2);
    const cs = G.physics.colliders.filter((c) => c.enabled !== false && Math.hypot(c.x - ax, c.z - az) < 3.5).map((c) => [c.type, r2(c.x), r2(c.z), c.r ?? [c.hw, c.hd, c.rot && r2(c.rot)], c.tag || c.name || c.kind || '']);
    const ppl = [...G.npcs, ...(G.enemies || [])].filter((n) => n.pos && Math.hypot(n.pos.x - ax, n.pos.z - az) < 4).map((n) => [n.def?.id, r2(n.pos.x), r2(n.pos.z), n.present]);
    return { cs, ppl, well: G.world.well && [r2(G.world.well.x), r2(G.world.well.z)] };
  }, { ax, az });
  console.log('COLS', JSON.stringify(r));
}

if (MODE === 'sweep') {
  // (AT=x,z: the stuck sweep's patch (tests/lib/stucksweep.js) round a spot, with a long budget: its notches, the same
  //  way feedback-guard's STUCK lists them)
  const [ax, az] = (process.env.AT || '-37.57,-8.42').split(',').map(Number);
  await page.addScriptTag({ path: path.join(HERE, 'lib/stucksweep.js') });
  const r = await ev(({ ax, az }) => {
    const G = game; G.story.update = () => {}; G.settings.controls = 'classic';
    const y = G.physics.groundAt(ax + 1.5, az);
    const a = SW.area('citadel', { at: { x: ax + 1.5, z: az, y }, maxR: 4, maxMs: 90000, confirm: 6, samplesMax: 2000 });
    return { cells: a.cells, tried: a.tried, capped: a.capped, trapped: (a.trapped || []).length, notches: (a.notches || []).map((n) => [n.x, n.z, n.angle, n.held, n.through]) };
  }, { ax, az });
  console.log('SWEEP', JSON.stringify(r));
}

if (MODE === 'olddial') {
  // (PX-612 #2, FX=base-13: a chapter 14 save whose Zoé had already given the old order (c10_zoeAsk, no px612_ask): the
  //  lamp room's dials turned by input to star, sun, wave still light the relay; px612_dial stays unset, so chapter 16's
  //  box keeps taking that order too)
  const r = await ev(() => {
    const G = game, f = G.flags; f.c10_zoeAsk = true; delete f.px612_ask; delete f.px612_dial;
    if (P.here() !== 'citadel' && G.regions?.sceneOf?.(G.hero.pos.x, G.hero.pos.z) !== 'citadel') { if (P.here() !== 'zeelich') P.enter('zeelich'); P.shipTo('zeelich_port'); P.settle(); }   // (base-13 starts in Zeelich: the ship home first)
    const z = P.talk('zoe', { run: true }); P.settle();
    const L = G.rooms.lighttop, OLD = [2, 0, 1], turns = [];
    for (let k = 0; k < 9 && !f.c10_light; k++) {
      const d = f.c10_dials || G.story.chapters.find((c) => c.key === 'network').light.start, i = d.findIndex((v, j) => v !== OLD[j]);
      if (i < 0) break;
      const s = L.searches.find((x) => x.id === 'dial' + (i + 1)); const u = P.use(s.x, s.z, { near: 0.8 }); P.settle(); turns.push([i + 1, u.r, (f.c10_dials || []).join()]);
    }
    for (let k = 0; k < 100 && (G.story._nw?.busy || G.state === 'dialog'); k++) { if (G.state === 'dialog') P.settle(); else G.step(0.1); }
    return { room: G.room?.id, talk: z.r, turns, dials: f.c10_dials, light: !!f.c10_light, dial612: f.px612_dial ?? null };
  });
  console.log('OLDDIAL', JSON.stringify(r));
  check('a chapter 14 save told star, sun, wave: the dials set to it light the relay', r.light && String(r.dials) === '2,0,1', JSON.stringify(r));
  check('... and px612_dial stays unset (chapter 16 keeps the old order for this save)', r.dial612 === null, '');
}

if (MODE === 'toshell') {
  // (PX-612 #4, FX=base-05 GAME_URL=…:8123: chapter 3's end at the platform console, the scene itself (toShell) run where
  //  the save stands: who says Baldino's two lines (his body only when he is in the scene), and no '[talk] absent' line)
  const r = await ev(() => {
    const G = game, C = G.story.cur, said = [], say0 = G.say.bind(G);
    G.say = (name, lines, done, speaker, color) => { said.push([name, speaker?.def?.id || null, String(Array.isArray(lines) ? lines[0] : lines).slice(0, 40)]); return say0(name, lines, done, speaker, color); };
    const bn = G.npcs.find((n) => n.def.id === 'baldino'), here = bn ? G.speakerHere(bn) : null, present = bn?.present ?? null;
    C.toShell(); for (let i = 0; i < 40 && said.length < 9; i++) P.settle();
    return { key: C.key, present, here, said: said.slice(0, 9), absent: G.absentTalks || [] };
  });
  console.log('TOSHELL', JSON.stringify(r));
  const bal = r.said.filter((x) => /Those doors|First we learn/.test(x[2]));
  check('chapter 3\'s sealed-shaft lines: Baldino\'s two said by him when he is here, else by his radio (named, dubbed)', bal.length === 2 && bal.every((x) => x[0] === (r.here ? 'n_baldino' : 'n_balradio') || /Baldino/.test(x[0])), JSON.stringify(bal));
  check('... and no absent speaker', !r.absent.length, JSON.stringify(r.absent));
}

if (MODE === 'pumpdbg') {
  const r = await ev(() => {
    const G = game, C = G.story.cur, A = C.pumpAt, out = [], v = G.hero.pos.clone();
    G.scene.traverse((o) => { if (!o.isMesh) return; o.getWorldPosition(v); if (Math.hypot(v.x - A.x, v.z - A.z) < 0.9) { let vis = true; for (let q = o; q; q = q.parent) if (!q.visible) vis = false; let top = o; while (top.parent) top = top.parent; out.push([o.geometry.type, +v.x.toFixed(2), +v.y.toFixed(2), +v.z.toFixed(2), vis, o.material?.color?.getHexString?.(), top === G.scene, o.layers.mask, o.frustumCulled]); } });
    return { A, gy: G.physics.groundAt(A.x, A.z), out };
  });
  console.log(JSON.stringify(r));
}

if (MODE === 'probe') {
  const r = await ev(() => {
    const G = game, W = G.world, C = G.story.cur, r2 = (p) => p && [+p.x.toFixed(2), +p.z.toFixed(2)];
    const npc = (id) => { const n = G.npcs.find((q) => q.def.id === id); return n ? { present: n.present, at: r2(n.pos) } : null; };
    return {
      house0: r2(W.houses[0].door), houses: W.houses.map((h) => [h.id, r2(h.door)]), well: r2(W.well), stall: W.stall, pump: r2(C.pumpAt),
      control: r2(W.station?.control?.door), pad: r2(W.spaceport?.pad), signs: W.signs.map((s) => [s.key, r2(s)]),
      people: Object.fromEntries(['zoe', 'arthur', 'gilbert', 'mira', 'pippa', 'tim', 'lulu', 'farmer1', 'farmer2', 'farmer3'].map((id) => [id, npc(id)])),
      hero: r2(G.hero.pos), obj: document.querySelector('#objective')?.textContent, markers: G.story.markers(),
    };
  });
  console.log(JSON.stringify(r, null, 1));
}

if (MODE === 'door') {
  // the colliders round his front door, in the door's frame (out: metres out of it; side: along its front, + as homeSpot)
  const r = await ev(() => {
    const G = game, W = G.world, H = W.houses.find((x) => x.id === 'twinsen'), ox = H.door.x - H.x, oz = H.door.z - H.z, l = Math.hypot(ox, oz), o = { x: ox / l, z: oz / l }, sd = { x: o.z, z: -o.x };
    const fr = (x, z) => [+(((x - H.door.x) * o.x + (z - H.door.z) * o.z)).toFixed(2), +(((x - H.door.x) * sd.x + (z - H.door.z) * sd.z)).toFixed(2)];
    const cs = G.physics.colliders.filter((c) => c.enabled !== false && Math.hypot(c.x - H.door.x, c.z - H.door.z) < 7).map((c) => ({ t: c.type, at: fr(c.x, c.z), r: c.r, hw: c.hw, hd: c.hd, top: +(c.top - G.physics.groundAt(c.x, c.z)).toFixed(2) }));
    const npcs = ['zoe', 'arthur'].map((id) => { const n = G.npcs.find((q) => q.def.id === id); return [id, n && fr(n.pos.x, n.pos.z)]; });
    return { door: H.door, o, sd, cs, npcs, sign: (window.__dbgSign = G.story.cur.farmSign) };
  });
  console.log(JSON.stringify(r));
}

if (MODE === 'shots') {
  fs.mkdirSync(OUT, { recursive: true });
  // a view: him put at (x, z), the flags given, then the camera set at `cam` ([x, height, z] from the subject) looking at
  // the subject (sx, sz): a fixed framing, the same before and after
  const shot = async (name, hx, hz, sx, sz, cam, flags = {}) => {
    await ev(({ hx, hz, sx, sz, cam, flags }) => {
      const G = game, h = G.hero;
      const { hideFoes, ...fl } = flags; Object.assign(G.flags, fl); G.story.applyFlags?.(); G.story.refreshCast?.({});
      if (G.room) G.exitRoom({ x: hx, z: hz, a: 0 }, true, true);
      h.pos.set(hx, G.physics.groundAt(hx, hz), hz); h.angle = Math.atan2(sx - hx, sz - hz);
      G.camRig?.snap?.(); for (let i = 0; i < 20; i++) G.step(1 / 30);
      G.updateObjective?.();
      // (a patrolling yard robot can stand on the subject in a still frame: those within 2.5 m are hidden for the shot)
      for (const e of G.enemies || []) if (e.rig?.root) e.rig.root.visible = !(hideFoes && Math.hypot(e.pos.x - sx, e.pos.z - sz) < 2.5);
      const Cm = G.camera, y = G.physics.groundAt(sx, sz);
      Cm.position.set(sx + cam[0], y + cam[1], sz + cam[2]); Cm.lookAt(sx, y + 0.8, sz); Cm.updateMatrixWorld();
      // (the frame's culling picks what is drawn from the camera: run it for the camera set here, as the frame loop does)
      G.shadowCull.update(G.room?.group || G.world.root, Cm, G.hero.pos); G.renderer.render();
    }, { hx, hz, sx, sz, cam, flags });
    const f = path.join(OUT, `${TAG}-${name}.png`);
    await page.screenshot({ path: f });
    console.log('capture', f);
  };
  const S = await ev(() => { const G = game, C = G.story.cur, W = G.world; return { pump: C.pumpAt, stall: W.stall, well: W.well, door: W.houses[0].door, hc: { x: W.houses[0].x, z: W.houses[0].z } }; });
  const out = (() => { const dx = S.door.x - S.hc.x, dz = S.door.z - S.hc.z, l = Math.hypot(dx, dz); return { x: dx / l, z: dz / l }; })();   // (out of his front door)
  const sc = { x: S.stall.x - Math.sin(S.stall.a) * 1.6, z: S.stall.z - Math.cos(S.stall.a) * 1.6 };   // (the stall's middle)
  // the cistern and its hand pump, once the cistern is found dry (Gilbert told), from the yard's open side (he stands off
  // to the side, out of the line to the pump)
  await shot('pump', S.pump.x + 2.6, S.pump.z + 2.2, S.pump.x - 0.6, S.pump.z - 0.7, [-4.0, 3.0, 5.0], { c8_home: true, c8_gilbert: true, c8_dry: true });
  await shot('pump-near', S.pump.x + 3.2, S.pump.z - 0.6, S.pump.x, S.pump.z, [2.0, 1.7, 1.2], { c8_home: true, c8_gilbert: true, c8_dry: true, hideFoes: true });
  if (process.env.TOP) await shot('pump-top', S.pump.x + 3.2, S.pump.z - 0.6, S.pump.x, S.pump.z - 1, [0.1, 9, 0.1], { c8_home: true, c8_gilbert: true, c8_dry: true, hideFoes: true });
  // Pippa's stall and the tape ring round the well, from above the square's south-west
  await shot('stall', S.well.x + 9, S.well.z + 9, (sc.x + S.well.x) / 2, (sc.z + S.well.z) / 2, [-7, 11, 10], { c8_home: true });
  await shot('stall-near', S.well.x + 9, S.well.z + 9, sc.x, sc.z, [-4.5, 3.0, 4.5], { c8_home: true });
  // home: his door, as he comes down into town at the chapter's start (Zoé not told yet)
  await shot('home', S.door.x + out.x * 9, S.door.z + out.z * 9, S.door.x, S.door.z, [out.x * 9 + out.z * 4, 4.5, out.z * 9 - out.x * 4], { c8_home: false });
  // the hill farms from Zoé's front door (her run starts there): the way north to the first farm
  await shot('farms', S.door.x - 1, S.door.z - 6, S.door.x - 3, S.door.z - 16, [1.5, 4.5, 11], { c8_home: true });
  // the farms' board itself, as he sees it from his front step (its painted face toward the door)
  await shot('sign', -49.0 + 1.0, 71.2 + 2.2, -49.0, 71.2, [3.0, 2.6, 4.2], { c8_home: true });
  // his door and the lane north to the farms from above: Zoé and Arthur waiting (not home yet), the farms' board
  await shot('door-top', S.door.x + out.x * 6, S.door.z + out.z * 6, S.door.x - 1.5, S.door.z - 4, [0.1, 16, 3], { c8_home: false });
  if (process.env.TOP) await shot('top', S.door.x - 1, S.door.z - 6, -47, 55, [0.1, 45, 0.1], { c8_home: true });
}

if (MODE === 'route') {
  const steps = await ev((BOARDED) => {
    const G = game, f = G.flags, C = G.story.cur, out = [];
    const objective = () => (document.querySelector('#objective')?.textContent || '').replace(/\s+/g, ' ').trim();
    const stars = () => G.story.markers().filter((m) => m.kind === 'star' && !m.way);
    const near = () => { const h = G.hero.pos, s = stars(); return s.sort((a, b) => Math.hypot(a.x - h.x, a.z - h.z) - Math.hypot(b.x - h.x, b.z - h.z))[0] || null; };
    // walk to the star (in a room: the star stands on its street door; through it then); the time is game time
    // (want: the step's own star, by its label — the town's errands are shown together, so the nearest is not the step's)
    const follow = (label, want) => {
      G.updateObjective(); P.settle();
      const h = G.hero.pos, s = want ? stars().filter((q) => want.test(q.label || '')).sort((a, b) => Math.hypot(a.x - h.x, a.z - h.z) - Math.hypot(b.x - h.x, b.z - h.z))[0] || null : near(), t0 = G.time, obj = objective();
      if (!s) { out.push({ label, obj, star: false }); return null; }
      const d0 = +Math.hypot(s.x - G.hero.pos.x, s.z - G.hero.pos.z).toFixed(1);
      let r = P.go(s.x, s.z, { tol: 2.2, run: true, maxT: 150 });
      if (G.state !== 'play') P.settle();
      const row = { label, obj, star: true, at: [+s.x.toFixed(1), +s.z.toFixed(1)], label2: s.label || '', d0, walk: +(G.time - t0).toFixed(1), r: r.r };
      out.push(row); return row;
    };
    const did = (row, ok) => { if (row) row.done = !!ok; };
    let row;
    const atRelay = !!f.c8_relay;   // (FX=base-11-relay: the save starts at the station's step)
    // (BOARDED=1 with FX=new-11-landing: the lane's thread on, its last steps set by flags as played (the gate, the cart
    //  boarded): the lane's own stars give way, and the station's star must follow)
    if (BOARDED && f.ev_v && !f.ev_board) { f.ev_gate = true; f.ev_board = true; out.push({ label: '(staged: the lane thread done by flags: ev_gate, ev_board)', star: true, done: true, skip: true }); }
    if (!atRelay) {
    row = follow('home: Zoé', /Zoé/); P.talk('zoe', { run: true }); P.settle(); did(row, f.c8_home);
    row = follow('Gilbert', /Gilbert/); P.talk('gilbert', { run: true }); P.settle(); did(row, f.c8_gilbert);
    row = follow('the fortress lever (dry)', /Cistern lever/); P.use(-33, -70, { run: true, kind: 'c8lever' }); P.wait(1); P.settle(); did(row, f.c8_dry);
    row = follow('the hand pump', /Hand pump/); for (let i = 0; i < 3; i++) { P.use(C.pumpAt.x, C.pumpAt.z, { kind: 'c8pump', near: 1.0 }); P.wait(0.8); P.settle(); } did(row, f.c8_pump === 3);
    row = follow('the fortress lever', /Cistern lever/); P.use(-33, -70, { kind: 'c8lever' }); P.wait(1); P.settle(); did(row, f.c8_fort);
    row = follow('the depot wheel', /Depot bunker/); { const w = C.wheelSpot; for (let k = 0; k < 8 && !f.c8_gap; k++) { const a = k * 0.8; P.go(w.x - Math.sin(a) * 4, w.z - Math.cos(a) * 4, { tol: 0.8, run: true, maxT: 90 }); P.settle(); P.tap('F1'); P.throwAt(w.x, w.z); P.settle(); } } did(row, f.c8_gap);
    row = follow('the bar: Tim and Lulu', /Lulu/); if (!f.c8_pippa && !f.c8_kids) { P.talk('lulu', { run: true }); P.settle(); } did(row, f.c8_kids || f.c8_pippa);
    { const D = C.depotDoor, q = D.at(4, 0); row = follow('the depot: Lulu at the gap', /Lulu/); P.go(q.x, q.z, { tol: 0.8, run: true, maxT: 120 }); P.settle(); P.wait(3); for (let k = 0; k < 2 && !f.c8_depot; k++) { P.talk('lulu', { run: true }); P.settle(); P.wait(4); P.settle(); } did(row, f.c8_depot); }
    row = follow('Mira', /Mira|Water Office/); if (!P.npc('mira')?.present) P.enter('office', { run: true }); P.talk('mira', { run: true }); P.settle(); did(row, f.c8_mira);
    row = follow('Pippa', /Pippa/); if (P.here() !== 'citadel') P.enter('citadel'); P.talk('pippa', { run: true }); P.settle(); if (G.state === 'shop') P.tap('Escape', 0.2); P.settle(); did(row, f.c8_pippa);
    row = follow('Tell Zoé', /Zoé|Home/); P.talk('zoe', { run: true }); P.wait(1); P.settle(); did(row, f.c8_zoeStart);
    for (const id of ['farmer1', 'farmer2', 'farmer3']) { row = follow('farm ' + id); const s = near(); const fid = s ? (['farmer1', 'farmer2', 'farmer3'].map((q) => P.npc(q)).filter((n) => n && !f['c8_' + n.def.id]).sort((a, b) => Math.hypot(a.pos.x - s.x, a.pos.z - s.z) - Math.hypot(b.pos.x - s.x, b.pos.z - s.z))[0]?.def.id) : id; P.talk(fid || id, { run: true }); P.wait(1); P.settle(); did(row, f['c8_' + (fid || id)]); }
    row = follow('the lighthouse', /Lighthouse/); { let t = 0; const Gp = C.gather; if (!f.c8_relay) P.go(Gp.x, Gp.z + 1, { tol: 2, run: true, maxT: 200 }); while (!f.c8_relay && t < 20) { G.step(0.1); t += 0.1; if (G.state !== 'play') P.settle(); } P.settle(); } did(row, f.c8_relay);
    }
    if (f.ev_v && !f.ev_board) out.push({ label: '(lane thread: board, Bram, Hedda: laneline.js stars, not this suite)', star: true, done: true, skip: true });
    if (!f.ev_v || f.ev_board) {
      row = follow('the control room', /Control room/); { const d = G.world.station.control.door; if (P.here() !== 'control') P.enter('control', { run: true }); let t = 0; while (!f.c8_vesk && t < 10) { G.step(0.1); t += 0.1; if (G.state !== 'play') P.settle(); } P.settle(); void d; } did(row, f.c8_vesk);
      if (P.here() !== 'citadel') P.enter('citadel', { run: true });   // (out of the control room first: the walk is the street's)
      // (the spaceport's star, as before PX-612; the plain walk to it snags on the station's yard, so the boarding is the
      //  playthrough's own: E at the pad's gangway)
      row = follow('the ship'); { const p = G.world.spaceport.pad; for (let k = 0; k < 3 && f.chapterKey === 'evacuation'; k++) { P.use(p.x - 4.2, p.z, { run: true, kind: 'c8ship' }); P.settle(60); P.settle(30); } } did(row, f.chapterKey === 'council');
    }
    return { out, talks: G.absentTalks || [] };
  }, !!process.env.BOARDED);
  for (const s of steps.out) {
    console.log(JSON.stringify(s));
    if (s.skip) continue;
    check(`${s.label}: an objective star (${s.obj || ''})`, !!s.star, s.star ? `star ${s.at} ${s.label2} ${s.d0} m off, walked ${s.walk} s (game time)` : 'none');
    check(`${s.label}: done`, !!s.done, '');
  }
  console.log('absentTalks', JSON.stringify(steps.talks));
}
console.log('TALK lines', talks.length, talks.slice(0, 10).join(' | '));
await browser.close();
process.exit(done());
