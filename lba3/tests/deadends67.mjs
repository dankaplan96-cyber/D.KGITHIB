// DEADENDS67 (docs/lba-maturity/DEADENDS-613.md C6, C7; the user's picks 8.12):
//   C6 "Locked door with sign" (src/game/zeelich29.js, ?zdoors613=old): Zeelich's five forecourt buildings each get a
//     shut door on the wall their forecourt meets, a plate by it and one line from Twinsen. By INPUT (A* over the game's
//     collision, Classic controls): to each forecourt, face the door, E: the prompt is the door's, the line his. Under the
//     switch: no door there, no prompt, the street's buildings as before.
//   C7 "Plank across the gap" (src/game/otrplank613.js, story/depth.js, story/ihomes.js; ?otrplank613=old): Otringal's
//     barges' yard and west quay, each a plank walk from the near shore over the old mooring rock to the far patch. By
//     INPUT, the line not in hand: the shore's looks point to it; over (no fall: his lowest height, unhurt), into the room
//     behind the door, a look, out, back over to the near shore. A flood fill from each plank finds nothing trapped. Save
//     & quit on the far yard → Continue: still there, walks back. Under the switch: no plank, the looks as before, and the
//     far-yard save is put back on the near shore.
//   Draw calls at fixed spots, default against the switch. Pictures (SHOTS=dir): before/after per place.
// Fixtures: base-05 (chapter 3, Zeelich's street), base-12 (the council chapter, Otringal). Automated runtime only
// (SwiftShader, headless Chromium). Nobody played this.
//   SERVE=1 node tests/deadends67.mjs
import { launch, open, menu, checker, URL0 } from './lib/boot.mjs';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
const { check, done } = checker({ info: 'always' });
const HARNESS = fileURLToPath(new URL('./lib/player.js', import.meta.url));
const SWEEP = fileURLToPath(new URL('./lib/stucksweep.js', import.meta.url));
const FIX = fileURLToPath(new URL('./fixtures/campaign/', import.meta.url));
const ONLY = process.env.ONLY || '';
const SHOTS = process.env.SHOTS || '';
if (SHOTS) fs.mkdirSync(SHOTS, { recursive: true });
let browser, context, page;
const ev = (f, a) => page.evaluate(f, a);
const iso = (s) => console.log('ISO  ' + s);
const fixture = (name) => { const j = JSON.parse(fs.readFileSync(path.join(FIX, name + '.save.json'), 'utf8')); for (const o of j.origins || []) o.origin = new URL(URL0).origin; return j; };
const helpers = () => ev(() => {
  const G = game;
  window._said = []; const sv = G.say; G.say = function (n, lines, ...a) { window._said.push((n ? n + ': ' : '') + [].concat(lines).join(' ')); return sv.call(this, n, lines, ...a); };
  window.said = () => { const s = window._said.slice(); window._said.length = 0; return s; };
  window.tp = (x, z) => { const h = G.hero; h.pos.set(x, G.physics.groundAt(x, z, 60), z); h.onGround = true; h.vy = 0; h.vel?.set(0, 0); G.camRig.snap?.(); G.step(0.2); P.settle(); };
  window.toArea = (id) => { G.regions.ensure(id, 'test'); G.enterRoom(id, null, true); P.settle(); G.story.refreshCast(); G.step(0.5); P.settle(); };
  window.xyz = () => { const h = G.hero.pos; return [+h.x.toFixed(2), +h.y.toFixed(2), +h.z.toFixed(2)]; };
  // (his lowest height and his life over a stretch of frames)
  if (!G._s67) { G._s67 = true; const st = G.step.bind(G); G.step = (dt) => { const v = st(dt); window.minY = Math.min(window.minY ?? Infinity, G.hero.pos.y); return v; }; }
  // draw calls at a spot, the camera settled
  window.calls = (x, z, a) => { const h = G.hero, R = G.renderer.renderer; tp(x, z); h.angle = a; G.camRig.snap?.(); G.camRig.lba && (G.camRig.lba.init = false); for (let i = 0; i < 8; i++) G.step(0.1); R.info.reset(); R.info.autoReset = false; G.frame(1 / 30, true); const c = R.info.render.calls, t = R.info.render.triangles; R.info.autoReset = true; return { calls: c, tris: t }; };
  G.settings.controls = 'classic';
});
const boot = async (name, q = '') => {
  if (browser) await browser.close();
  ({ browser, context, page } = await launch({ scale: 1, storageState: name ? fixture(name) : undefined }));
  page.setDefaultTimeout(0);
  await open(page, '?nocine' + q); await menu(page, name ? 'continue' : 'new');
  await ev(() => { for (let i = 0; i < 40; i++) game.step(0.05); P.settle(); });
  await helpers();
};
const saveQuit = async (q = '') => {
  await ev(() => { P.release(); P.settle(); P.tap('Escape', 0.1); });
  const reloaded = page.waitForEvent('load', { timeout: 600000 });
  await page.click('#pause [data-act="quit"]', { timeout: 60000, noWaitAfter: true });
  await reloaded;
  await page.waitForFunction(() => window.game && document.querySelector('#loading').classList.contains('hidden') && !window.game.preparing, null, { timeout: 900000 });
  await ev(() => { game.testFreeze = true; });
  await page.addScriptTag({ path: HARNESS });
  await menu(page, 'continue');
  await ev(() => { for (let i = 0; i < 40; i++) game.step(0.05); P.settle(); });
  await helpers();
};
const shot = async (n) => { if (!SHOTS) return; await ev(() => { game.renderer.render(); }); await page.screenshot({ path: path.join(SHOTS, n + '.png'), type: 'png', timeout: 240000 }); };

// ================================================================== C6 · Zeelich's forecourt doors
const C6 = {};
if (!ONLY || ONLY === '6') {
  for (const q of ['', '&zdoors613=old']) {
    const old = !!q;
    iso(`fixture base-05: chapter 3 on Zeelich's street (Continue)${q}`);
    await boot('base-05', q);
    const z = await ev(() => { const Z = game.rooms.zeelich; return { room: game.room?.id ?? 'citadel', placed: Z?.z29?.placed, skipped: Z?.z29?.skipped, doors: (Z?.zdoors67 || []).map((d) => ({ id: d.id, word: d.word, key: d.key, at: d.at, face: d.face })), marks: (Z?.quiet613 || []).filter((m) => /^zd67_/.test(m.key || '')).length }; });
    C6[old ? 'old' : 'def'] = z;
    if (!old) {
      check('C6: five forecourt doors on Zeelich\'s street, each with its plate and line', z.doors.length === 5 && z.marks === 5, z);
      for (const d of z.doors) {
        const r = await ev((d) => {
          const G = game; window.said();
          const fx = d.at.x + Math.sin(d.face) * 1.3, fz = d.at.z + Math.cos(d.face) * 1.3;
          const w = P.go(fx, fz, { tol: 0.35, maxT: 120 }); P.face(d.at.x, d.at.z); G.step(0.1);
          const tg = P.target(), it = G.findInteractable();
          P.tap('KeyE', 0.1); P.settle();
          const s1 = window.said();
          P.tap('KeyE', 0.1); P.settle();   // (again: the same line, nothing else)
          return { walk: w.r, kind: it?.kind, label: tg?.label, s1, s2: window.said(), at: xyz(), state: G.state };
        }, d);
        check(`C6 ${d.id} (${d.word}): walked to its forecourt (INPUT), the shut door's prompt, E: Twinsen's one line; E again: the same`, r.walk === 'arrived' && r.kind === 'shut' && r.s1.length === 1 && /^n_hero: /.test(r.s1[0]) && r.s1[0].toLowerCase().includes(d.word.toLowerCase()) && r.s2.length === 1 && r.s2[0] === r.s1[0] && r.state === 'play', r);
      }
      await shot('c6-after');
      C6.callsDef = await ev((d) => calls(d.at.x + Math.sin(d.face) * 6, d.at.z + Math.cos(d.face) * 6, d.face + Math.PI), z.doors[0]);
    } else {
      check('C6 ?zdoors613=old: no door, no plate, no line on the forecourts', z.doors.length === 0 && z.marks === 0, z);
      const D = C6.def?.doors || [];
      const none = await ev((D) => D.map((d) => { const fx = d.at.x + Math.sin(d.face) * 1.3, fz = d.at.z + Math.cos(d.face) * 1.3; const w = P.go(fx, fz, { tol: 0.35, maxT: 120 }); P.face(d.at.x, d.at.z); game.step(0.1); const it = game.findInteractable(); return { id: d.id, walk: w.r, kind: it?.kind || null }; }), D);
      check('C6 ?zdoors613=old: at each forecourt (INPUT) no shut-door prompt', none.length === 5 && none.every((n) => n.kind !== 'shut'), none);
      check('C6: the street\'s buildings the same under both (placed, skipped)', JSON.stringify(z.placed) === JSON.stringify(C6.def?.placed) && JSON.stringify(z.skipped) === JSON.stringify(C6.def?.skipped), { def: C6.def?.placed, old: z.placed });
      await shot('c6-before');
      C6.callsOld = await ev((d) => calls(d.at.x + Math.sin(d.face) * 6, d.at.z + Math.cos(d.face) * 6, d.face + Math.PI), C6.def.doors[0]);
      console.log('INFO C6 draw calls (6 m before z29-north\'s forecourt): default ' + JSON.stringify(C6.callsDef) + ', =old ' + JSON.stringify(C6.callsOld));
    }
  }
}

// ================================================================== C7 · Otringal's plank walks
let farSave = null;
if (!ONLY || ONLY === '7') {
  iso('fixture base-12: the council chapter (Continue); the Esmer line not in hand');
  await boot('base-12');
  const p0 = await ev(() => { game.hero.arms.line = false; toArea('isle_otringal'); const D = game.story.depth; return { room: game.room?.id, yard: D.far.yard.planks, quay: D.far.quay.planks, cols: game.physics.colliders.filter((c) => c.plank613 === true).length }; });
  check('C7: both plank walks built with the mooring rocks (slats, rails, the brinks under them cut back)', p0.room === 'isle_otringal' && p0.yard?.spans.length === 2 && p0.quay?.spans.length === 2 && p0.cols > 40, p0);
  for (const id of ['yard', 'quay']) {
    const door = id === 'yard' ? 'otringal-40-43' : 'otringal--49-55', room = id === 'yard' ? 'ih_otringal_40_43' : 'ih_otringal_m49_55';
    // the looks on the near shore: the davit's, and the door's across the gap (ihomes.js)
    const L = await ev(({ id, door }) => {
      const G = game, D = G.story.depth, C = D.far[id]; toArea('isle_otringal'); tp(C.N.x, C.N.z); window.said();
      const a = P.use(C.def.nPost.x, C.def.nPost.z, { kind: 'dx_farlook', near: 0.9, match: 1.4 }).r; const sa = window.said();
      const d = G.story.ihomes.ours('isle_otringal').find((q) => q.id === door), s = G.story.ihomes.farSpot(G.room, d);
      const b = s ? P.use(s.x, s.z, { kind: 'ihfar', near: 1.0, match: 2.4 }).r : 'no spot'; const sb = window.said();
      return { a, sa, b, sb, rings: G.story.lineTargets().filter((t) => /^dx_/.test(t.id)).length };
    }, { id, door });
    check(`C7 ${id}: on the near shore (INPUT): the davit's look and the door's look point to the plank walk; no ring without the line`, L.a === 'used' && L.sa.some((l) => /plank walk/.test(l)) && L.b === 'used' && L.sb.some((l) => /plank walk/.test(l)) && L.rings === 0 && !L.sa.concat(L.sb).some((l) => /No way over on foot|can't walk it/.test(l)), L);
    const W = await ev(({ id, room }) => {
      const G = game, D = G.story.depth, C = D.far[id], h = G.hero; tp(C.N.x, C.N.z); window.said();
      const hp0 = h.hp; window.minY = Infinity;
      const toM = P.go(C.M.x, C.M.z, { tol: 0.5, maxT: 90 }).r, atM = xyz();
      const toF = P.go(C.F.x, C.F.z, { tol: 0.6, maxT: 90 }).r, atF = xyz();
      for (let i = 0; i < 20; i++) { G.step(0.1); P.settle(); }
      const over = { toM, atM, toF, atF, lowest: +(Math.min(C.N.y, C.F.y) - 0.3).toFixed(2), minY: +window.minY.toFixed(2), hurt: hp0 - h.hp, flag: !!G.flags['dx_far_' + id], side: D.farSide(C), said: window.said() };
      // the door across: in, a look, out
      const dd = G.story.ihomes.doors().find((q) => q.room === room);
      const inn = dd ? P.go(dd.x, dd.z, { tol: 0.3, maxT: 60 }).r : 'no door'; for (let i = 0; i < 40 && G.trans; i++) G.step(0.1); P.settle();
      return { over, inn, inside: G.room?.id };
    }, { id, room });
    check(`C7 ${id}: from the near shore over the plank to the mooring rock and on to the far patch (INPUT, Up held: A*), no fall, unhurt; the arrival line once`, W.over.toM === 'arrived' && /^(arrived|state:dialog)$/.test(W.over.toF) && W.over.side === 'F' && W.over.flag && W.over.hurt <= 0 && W.over.minY > W.over.lowest && W.over.said.length >= 1, W.over);
    check(`C7 ${id}: on to the door across (INPUT): it leads into ${room}`, W.inside === room, { inn: W.inn, inside: W.inside });
    const B = await ev(({ id, room }) => {
      const G = game, D = G.story.depth, C = D.far[id], h = G.hero; window.said();
      // a look round the room (each of its looks by INPUT: to it, E), then out by its door
      const looks = []; let xz = null;
      G.story.ihomes.interactables((d, r, it) => { if (it.kind === 'ihlook') looks.push({ x: xz[0], z: xz[1], key: it.key }); }, (x, z) => { xz = [x, z]; return 0; });
      const lk = looks.map((l) => { const r = P.use(l.x, l.z, { kind: 'ihlook', near: 0.8, match: 1.6 }).r; return { key: l.key, r }; });
      const lkSaid = window.said();
      const ex = G.room?.exits?.find((e) => /-out$/.test(e.to)) || G.room?.exits?.[0];
      const out = ex ? P.through(ex.x, ex.z) : { r: 'no exit' }; for (let i = 0; i < 40 && G.trans; i++) G.step(0.1); P.settle();
      const outAt = { room: G.room?.id, at: xyz() };
      const hp0 = h.hp; window.minY = Infinity;
      const toM = P.go(C.M.x, C.M.z, { tol: 0.5, maxT: 120 }).r;
      const toN = P.go(C.N.x, C.N.z, { tol: 0.6, maxT: 90 }).r;
      return { looks: lk, lkSaid: lkSaid.length, out: out.r, outAt, toM, toN, at: xyz(), lowest: +(Math.min(C.N.y, C.F.y) - 0.3).toFixed(2), minY: +window.minY.toFixed(2), hurt: hp0 - h.hp, side: D.farSide(C) };
    }, { id, room });
    check(`C7 ${id}: in the room each look by INPUT (Twinsen says it); out (INPUT) onto the far patch, back over the plank to the near shore (INPUT), no fall, unhurt`, B.looks.length >= 1 && B.looks.every((l) => l.r === 'used') && B.lkSaid >= B.looks.length && B.outAt.room === 'isle_otringal' && B.toM === 'arrived' && B.toN === 'arrived' && B.side === 'N' && B.hurt <= 0 && B.minY > B.lowest, B);
  }
  // a flood fill seeded on each plank (the stuck sweep's): nothing trapped on the planks, the rock, the far patches
  await page.addScriptTag({ path: SWEEP });
  for (const [id, k] of [['yard', 0], ['yard', 1], ['quay', 0], ['quay', 1]]) {
    const F = await ev(([id, k]) => { const G = game, C = G.story.depth.far[id], S = C.planks.spans[k], h = G.hero; const mx = (S.a.x + S.b.x) / 2, mz = (S.a.z + S.b.z) / 2;
      // (seeded on the slat nearest the span's middle: the quay's far span bends)
      const sl = G.physics.colliders.filter((c) => c.plank613 === true).sort((p, q) => Math.hypot(p.x - mx, p.z - mz) - Math.hypot(q.x - mx, q.z - mz))[0]; const x = sl.x, z = sl.z; h.pos.set(x, sl.top, z); h.onGround = true; h.vy = 0; G.step(0.2); P.settle(); const at = { x, y: h.pos.y, z };
      const r = SW.area('isle_otringal', { at, maxR: 18, confirm: 40 }); tp(C.N.x, C.N.z);
      return { at: [+x.toFixed(2), +at.y.toFixed(2), +z.toFixed(2)], err: r.err || null, cells: r.cells, samples: r.samples, capped: r.capped, trapped: r.trapped || [], ms: r.ms }; }, [id, k]);
    check(`C7 ${id}: a flood fill from the ${k ? 'far' : 'near'} plank (stuck sweep, 18 m round): nothing trapped`, !F.err && F.cells > 300 && !F.trapped.length, F);
  }
  // Save & quit on the far yard, Continue: still there; back on foot
  const s0 = await ev(() => { const G = game, C = G.story.depth.far.yard; tp(C.N.x, C.N.z); const w = P.go(C.M.x, C.M.z, { tol: 0.5, maxT: 90 }).r; const w2 = P.go(C.F.x, C.F.z, { tol: 0.6, maxT: 90 }).r; P.settle(); G.step(0.2); G.save(false); return { w, w2, at: xyz(), s: localStorage.getItem('lba3_save_v1') }; });
  farSave = s0.s;
  await shot('c7-after-yard');
  await saveQuit();
  const s1 = await ev(() => { const G = game, D = G.story.depth, C = D.far.yard; const side = D.farSide(C), at = xyz(); const hp0 = G.hero.hp; window.minY = Infinity; const a = P.go(C.M.x, C.M.z, { tol: 0.5, maxT: 90 }).r, b = P.go(C.N.x, C.N.z, { tol: 0.6, maxT: 90 }).r; return { room: G.room?.id, side, at, a, b, end: D.farSide(C), minY: +window.minY.toFixed(2), hurt: hp0 - G.hero.hp }; });
  check('C7: Save & quit on the far yard → Continue: there still; back over the plank on foot (INPUT)', s0.w === 'arrived' && s0.w2 === 'arrived' && s1.room === 'isle_otringal' && s1.side === 'F' && s1.a === 'arrived' && s1.b === 'arrived' && s1.end === 'N' && s1.hurt <= 0, { s0: { w: s0.w, w2: s0.w2, at: s0.at }, s1 });
  const j = await ev(() => game.story.journal().flatMap((c) => c.lines.map((l) => l.key)).filter((k) => /^dx_j_far_/.test(k)));
  check('C7: the journal: the yard and the quay, by their plank walks', j.includes('dx_j_far_yard_plank') && j.includes('dx_j_far_quay_plank'), j);
  await ev(() => { const C = game.story.depth.far.quay; tp(C.N.x, C.N.z); game.hero.angle = Math.atan2(C.M.x - C.N.x, C.M.z - C.N.z); game.camRig.snap?.(); for (let i = 0; i < 6; i++) game.step(0.1); return true; });
  await shot('c7-after-quay');
  const cd = await ev(() => { const C = game.story.depth.far.yard; return calls(C.N.x, C.N.z, Math.atan2(C.M.x - C.N.x, C.M.z - C.N.z)); });

  // ?otrplank613=old: as before; the far-yard save is put back on the near shore
  iso('?otrplank613=old: fixture base-12 (Continue)');
  await boot('base-12', '&otrplank613=old');
  const o0 = await ev(() => { game.hero.arms.line = false; toArea('isle_otringal'); const G = game, D = G.story.depth, C = D.far.yard; tp(C.N.x, C.N.z); window.said(); const a = P.use(C.def.nPost.x, C.def.nPost.z, { kind: 'dx_farlook', near: 0.9, match: 1.4 }).r; return { planks: !!(D.far.yard.planks || D.far.quay.planks), cols: G.physics.colliders.filter((c) => c.plank613).length, a, s: window.said() }; });
  check('C7 ?otrplank613=old: no plank walk, no collider of it; the davit says no way over on foot', !o0.planks && o0.cols === 0 && o0.a === 'used' && o0.s.some((l) => /No way over on foot/.test(l)), o0);
  await shot('c7-before-yard');
  const co = await ev(() => { const C = game.story.depth.far.yard; return calls(C.N.x, C.N.z, Math.atan2(C.M.x - C.N.x, C.M.z - C.N.z)); });
  await ev(() => { const C = game.story.depth.far.quay; tp(C.N.x, C.N.z); game.hero.angle = Math.atan2(C.M.x - C.N.x, C.M.z - C.N.z); game.camRig.snap?.(); for (let i = 0; i < 6; i++) game.step(0.1); return true; });
  await shot('c7-before-quay');
  console.log('INFO C7 draw calls (the yard\'s near shore, facing the rock): default ' + JSON.stringify(cd) + ', =old ' + JSON.stringify(co));
  if (farSave) {
    await page.evaluate((s) => localStorage.setItem('lba3_save_v1', s), farSave);
    await open(page, '?nocine&otrplank613=old'); await menu(page, 'continue');
    await ev(() => { for (let i = 0; i < 40; i++) game.step(0.05); P.settle(); });
    await helpers();
    const o1 = await ev(() => { const G = game, D = G.story.depth, C = D.far.yard; G.step(0.5); P.settle(); return { room: G.room?.id, at: xyz(), side: D.farSide(C), line: !!G.hero.arms?.line }; });
    check('C7 ?otrplank613=old: the default\'s far-yard save, Continue, the line not in hand: put back on the near shore', o1.room === 'isle_otringal' && (o1.line || o1.side === 'N'), o1);
  } else check('C7 ?otrplank613=old: the far-yard save loaded (no save was made)', false);
}
if (browser) await browser.close();
process.exit(done() ? 1 : 0);
