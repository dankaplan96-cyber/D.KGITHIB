// HEAD-SPREAD (registry 357, the owner's note "heads go inside things", rows 307, 323, 212): the work stops HEAD-613 left
// open, and the placement paths that never passed walkers.js setRound (story marks, cast rounds, the islands' and the
// Hamalayi's indoor people). For each named case: the person posed at the stop the game gives them, as tests/gar613.mjs
// sweeps it (its own rig, the work pose from its start, the head's points against what is drawn: tests/lib/headclip.js),
// once with ?headspread=old and once without; a round's stop is also played as the game plays it (the resident put on
// the stop as it arrives, the game stepped 4 s with the hero 3.4 m off: its step up to the thing, the hands' layer, its
// neighbours' shoves all the game's). Checks (the new run): the head held in at most CLIP m, posed (from 1 s) and played
// (from 1.5 s); the deepest frame no deeper than old; the working hand no farther off than old (+0.5 cm) or within 5 cm;
// the work pose not stood down (as played, for a round's stop); the stop within MOVE m and TURN rad of old (the purpose
// readable). An open case: its stop unchanged.
// Env: CASES=<regexp on who@stop> (default all); OLD=0 / NEW=0 skip a run; SEARCH=who@stop[,…]: the least stop change
// (GRID='b:…;s:…;t:…', TRIES) that takes the head out, a round's stop accepted only as played; SEARCHIN=old: searched
// from the old stop; PIN=who@stop[,…]: a neighbour put on its stop for each play (a case's own `pin` likewise);
// ANIMS=who@stop:anim; DIAG=1: frame lines; SHOTS=dir: a picture of each case (old and new), for
// captures/head-spread/sheet.jpg (tools/head-spread-sheet.py).
// SERVE=1 / GAME_URL as the other suites. One browser at a time. Evidence: automated runtime only (SwiftShader).
import { launch, open, menu, checker } from './lib/boot.mjs';
import { fileURLToPath } from 'node:url';
import fs from 'node:fs';
import path from 'node:path';
const { check, done } = checker({ info: 'always' });
const CLIP = 0.02, MOVE = 0.75, TURN = 0.5;
const SHOTS = process.env.SHOTS; if (SHOTS) fs.mkdirSync(SHOTS, { recursive: true });
const lib = (f) => fileURLToPath(new URL('./lib/' + f, import.meta.url));
// state: no-air's chapter states (tests/no-air.mjs STATES, by index); areas built for it
const CASES = [
  // Citadel, Mr Bazoo's shop (state 0: the dry town; 2: the water back, his packing)
  { k: 'mrbazoo@baz_back', st: 0, areas: ['bazoo'], open: 'the one stop that clears the trunk (0.3 m back, 0.45 rad) is at the edge of his reach: as played he worked in one run and stood down in the next' },
  { k: 'mrbazoo@baz_goods', st: 0, areas: ['bazoo'], open: 'setDown bends his trunk into the table and its shelf at any stop within 0.45 m / 0.45 rad (the pose, not the stop)' },
  { k: 'mrbazoo@baz_pack', st: 0, areas: ['bazoo'], open: 'as baz_goods (the same table)' },
  { k: 'mrbazoo@baz_crates', st: 0, areas: ['bazoo'], open: 'as baz_goods (the back corner table)' },
  // Citadel, the ticket office: the way in (held already 0 since HEAD-613; the deepest frame is the note)
  { k: 'rollo@rollo_ask', st: 0, areas: ['ticket'], peak: true },
  // the Orchard's press house: no free spot at his barrels or crates, Zett stands on the floor's last-resort spot, facing the back wall (story/isleslife.js spotIn; t0 his one stop)
  { k: 'il_zett@t0', st: 5, areas: ['isle_orchard', 'ih_orchard_4_28'], room: 'ih_orchard_4_28' },
  // the Platform: Delve at the mine's face
  { k: 'pf_miner2@m2_mine', st: 5, areas: ['isle_platform'], pin: ['pf_miner1@m1_mine'] },   // (played with his mate on the mate's stop at the same face: the two shove apart)
  // Mosquibee's meadow: the hive keeper and her two tenders at the great hive and the beds
  { k: 'mb_bzzra@bz_great', st: 5, areas: ['isle_mosquibee'], open: 'the stops that clear it in the pose stand it down as the game plays it (the step up to the hive puts the face back in): none kept' },
  { k: 'mb_bzzra@bz_hive', st: 5, areas: ['isle_mosquibee'] },
  { k: 'mb_tend1@t1_hive', st: 5, areas: ['isle_mosquibee'], open: 'no stop within 0.75 m back / 0.45 m aside / 0.45 rad takes the face out of the hive with the hands on it' },
  { k: 'mb_tend1@t1_bed', st: 5, areas: ['isle_mosquibee'] },
  { k: 'mb_tend2@t2_hive', st: 5, areas: ['isle_mosquibee'], open: 'the stops that clear it here stand the pose down in tests/gar613.mjs (he steps back in): none kept' },
  { k: 'mb_tend2@t2_bed', st: 5, areas: ['isle_mosquibee'] },
  { k: 'mb_tend2@t2_hive2', st: 5, areas: ['isle_mosquibee'], open: 'the one stop that clears it here keeps 15.7 cm in tests/gar613.mjs: not kept' },
  { k: 'mb_flier@fl_stall', st: 5, areas: ['isle_mosquibee'], open: 'setDown at the stall: no stop change clears it (not in the named list; found by the sweep)' },
  // the observatory, chapter 10 with the dome lit: Yorna at the telescope's setting lever (a story mark: story/netline.js)
  { k: 'yorna@mark', st: 30, areas: ['hamalayi', 'obsv'], open: 'a 1 m post stands 0.13 m before her at the lever; only a 0.85 m move clears it (a story mark the scene hangs off)' },
];
const SEL = process.env.CASES ? new RegExp(process.env.CASES) : null;
// (ANIMS='who@stop:anim,…': another work pose tried at that stop, a look for the search, not a game change)
const ANIMS = Object.fromEntries((process.env.ANIMS || '').split(',').filter(Boolean).map((p) => [p.slice(0, p.lastIndexOf(':')), p.slice(p.lastIndexOf(':') + 1)]));
const SEARCH = (process.env.SEARCH || '').split(',').filter(Boolean);
// (GRID='b:0,0.2;s:-0.3,0;t:0.6,0.9': the search's own steps; TRIES: how many places it may try)
const GRID = process.env.GRID ? Object.fromEntries(process.env.GRID.split(';').map((p) => { const [k, v] = p.split(':'); return [k, v.split(',').map(Number)]; })) : null;
const NAsrc = fs.readFileSync(fileURLToPath(new URL('./no-air.mjs', import.meta.url)), 'utf8');
const at0 = NAsrc.indexOf('const STATES = [') + 'const STATES = '.length;
const STATES = (0, eval)('(' + NAsrc.slice(at0, NAsrc.indexOf('\n];', at0) + 2) + ')');

let browser, page;
const ev = (f, a) => page.evaluate(f, a);
async function boot(old, areas) {
  if (browser) await browser.close();
  ({ browser, page } = await launch({ width: 960, height: 540 }));
  page.setDefaultTimeout(1800000);
  await open(page, '?nocine' + (old ? '&headspread=old' : '')); await menu(page, 'new');
  await page.addScriptTag({ path: lib('contact.js') });
  await page.addScriptTag({ path: lib('headclip.js') });
  return ev(async ([areas, DIAG]) => {
    const G = game; P.settle();
    window.WH = await import('./src/game/workhands.js'); window.RL = await import('./src/game/roomlife.js'); window.M613 = await import('./src/game/props613.js');
    window.HS = await import('./src/game/head613.js'); window.DIAG = DIAG; window.THREE_ = await import('three'); window.IHm = await import('./src/game/ihomes.js');
    await M613.load613(134);
    window.BASE = JSON.parse(JSON.stringify(G.flags));
    for (const a of areas) G.regions.ensure(a, 'test');
    G.story.applyFlags(); G.step(0.2);
    window.setChapter = (key, extra = {}) => {
      const f = G.flags; P.settle();
      for (const k of Object.keys(f)) delete f[k];
      Object.assign(f, JSON.parse(JSON.stringify(BASE)), { prologueDone: key !== 'well', intro: true, chapterKey: key, c1_water: key !== 'project', c1_done: true }, extra);
      f.chapter = G.story.chapters.findIndex((c) => c.key === key); G.hero.hasBall = true;
      G.story.applyFlags(); G.story.refreshCast(); G.step(0.2);
    };
    const ONE_OFF = { setDown: [0.15, 1.0], pickup: [0.1, 0.8], reachHigh: [0.2, 1.2] };   // (workhands.js ACTS env: the hand's weight above 0)
    const WORK = { tinker: 1, kneelWork: 1, potting: 1, search: 1, use: 1, pump: 1, pumpGrip: 1, reach: 1, tapTurn: 1, touchWater: 1, door: 1, setDown: 1.2, pickup: 0.95, reachHigh: 1.3, wipe: 1 };
    const HS2 = (window.HS2 = {});
    HS2.go = (scene, x, z) => {
      const h = G.hero, here = G.room?.id ?? 'citadel';
      if (here !== scene) { if (scene === 'citadel') G.exitRoom({ x, z, a: 0 }, true, true); else G.enterRoom(scene, null, true, true); G.story.refreshCast(); G.step(0.3); P.settle(); }
      const R = G.room;
      if (!R || R.outdoor) { h.pos.set(x, G.physics.groundAt(x, z), z); h.onGround = true; h.vy = 0; if (G.camRig.lba) G.camRig.lba.init = false; G.step(0.2); P.settle(); }
      return G.room?.id ?? 'citadel';
    };
    // every stop of a hand action the game gives this person now: a round's (setRound), a track's (story placement with
    // goto/face: t0, t1 …), a cast round's (roomlife.js castStops / StoryRounds.stops), else the placed mark
    HS2.stops = (who) => {
      const n = G.npcs.find((x) => x.def.id === who); if (!n) return [];
      const out = [], add = (stop, x, z, a, anim, y) => { if (WORK[anim]) out.push({ who, stop, x, z, a, anim, y }); };
      if (n.stops?.length) { for (const s of n.stops) if (!s.seat && !s.door) { add(s.id, s.x, s.z, s.a, n.actAnim(s), s.y); if (out.length && out[out.length - 1].stop === s.id) out[out.length - 1].step = true; } return out; }
      if (!n.present) return out;
      const tr = n.placed?.track;
      if (tr?.length) {
        let an = n.placed.anim, i = 0, g = null;
        for (const op of tr) {
          if (op.op === 'call') { const o = {}; try { op.fn(o); } catch { /* not an anim setter */ } if (o.forceAnim) an = o.forceAnim; }
          if (op.op === 'goto') g = op;
          if (op.op === 'face' && g) { add('t' + i++, g.x, g.z, op.a, an, n.pos.y); g = null; }
        }
        if (out.length) return out;
      }
      const R = G.story.interiors?.rounds;
      let D = null; try { D = R?.defFor(n); } catch { D = null; }
      if (D) {
        let st = null;
        try { if (D.ch) st = n.placed ? RL.castStops(G, D, n.placed, R.castNav(D)) : null; else { const room = G.regions.built(D.room); if (room && G.room === room && R.onMark(D, n.placed || { x: n.pos.x, z: n.pos.z, anim: n.forceAnim })) st = R.stops(D, room); } } catch { st = null; }
        for (const s of st || []) if (!s.mark) add(s.id, s.x, s.z, s.a, s.act, n.pos.y);
      }
      add('mark', n.pos.x, n.pos.z, n.placed?.a ?? n.angle, n.forceAnim, n.pos.y);
      return out;
    };
    // (as the game: a pose that stands down at a round's stop is tried again from the step the walker takes in to the thing,
    //  walkers.js stepFor — tests/gar613.mjs does the same)
    HS2.pose = (c, shot) => {
      const r = HS2.pose1(c, shot);
      if (!r.stood || !c.step) return r;
      const n = G.npcs.find((x) => x.def.id === c.who), st = n.stops?.find((q) => q.id === c.stop);
      const m = st && n.stepFor({ ...st, x: c.x, z: c.z, a: c.a, _st: undefined });
      if (!m) return r;
      const r2 = HS2.pose1({ ...c, x: m.x, z: m.z }, shot);
      return { ...r2, x: r.x, z: r.z, stepped: [+m.x.toFixed(3), +m.z.toFixed(3)], stoodAt: r.tl };
    };
    HS2.pose1 = (c, shot) => {
      const n = G.npcs.find((x) => x.def.id === c.who), rig = n.rig, len = WORK[c.anim];
      // (each pose found afresh: what the hands' layer kept from an earlier look at this place — workhands.js plans, the
      //  gathered surfaces — is let go, so one case's answer does not hang on what was measured before it)
      if (n._wh) { n._wh.plans?.clear(); n._wh.sig = -1; }
      WH.lookAhead?.(G, c.x, 0, c.z, c.a);
      const keep = { x: n.pos.x, y: n.pos.y, z: n.pos.z, a: n.angle, vis: rig.root.visible, lod: rig.lodN, par: rig.root.parent, nf: rig.noFidget };
      const indoor = G.room && !G.room.outdoor;
      const y = G.physics.groundAt(c.x, c.z, (c.y ?? (indoor ? G.hero.pos.y : 1e9)) + 0.4);
      n.pos.set(c.x, y, c.z); n.angle = c.a;
      rig.root.visible = true; rig.lodN = 0; rig.noFidget = true; if (!rig.root.parent) G.scene.add(rig.root);
      const dt = 1 / 30, frames = Math.round((len > 1 ? len + 0.15 : 2.6) / dt);
      rig.standFor = null; rig.t = 0; delete n._hg; if (n._wh) { n._wh.P = null; n._wh.key = ''; n._wh.w = 0; n._wh.pre = ''; }
      rig.play('idle'); rig.update(dt, 0);
      rig.root.position.copy(n.pos); rig.root.rotation.y = n.angle; rig.root.updateMatrixWorld(true);
      rig.play(c.anim); G.scene.updateMatrixWorld();
      let T = null, clip = 0, held = 0, stood = false, what = null, tl = [], work = 0, gapMid = 9, dg = [], url = null;
      for (let i = 0; i < frames; i++) {
        rig.root.position.copy(n.pos); rig.root.rotation.y = n.angle;
        rig.play(c.anim); rig.update(dt, 0);
        rig.root.position.copy(n.pos); rig.root.rotation.y = n.angle; rig.root.updateMatrixWorld(true);
        if (rig.anim !== c.anim && i > 20) { stood = true; if (shot && !url) url = HS2.snap(n); break; }
        if (!T) T = HC.tris(n, 2.0);
        const k = HC.clip(n, T); tl.push(Math.round(k.d * 100));
        if (i * dt >= 1.0) held = Math.max(held, k.d);
        // (a one-off action — setDown, pickup, reachHigh — has its hand on the thing only in its middle, ONE_OFF s: the
        //  deepest frame and the nearest hand there; its 'held' from 1 s is its way back)
        const one = ONE_OFF[c.anim];
        if (one && i * dt >= one[0] && i * dt <= one[1]) { work = Math.max(work, k.d); const gg = CT.handGap(n, 'R', CT.roots(), 0.8).d ?? 0.8; gapMid = Math.min(gapMid, gg); }
        if (shot && i === (one ? Math.round(((one[0] + one[1]) / 2) / dt) : frames - 1)) url = HS2.snap(n);
        if (window.DIAG) dg.push(`${i}:${Math.round(k.d * 100)}/${Math.round((CT.handGap(n, 'R', CT.roots(), 0.8).d ?? 0.8) * 100)}/${n._wh?.why || '-'}/${n._wh?.P ? 'P' + (n._wh.P.lean ?? '') + ',' + (n._wh.P.lift ?? '') : '-'}/u${(n._hg?.u ?? 0).toFixed(2)}`);
        if (k.d > clip) { clip = k.d; what = k.what?.name; if (window.DIAG && HC.whatObj) { const B = new (G.hero.pos.constructor)(), b0 = new B.constructor(), b1 = new B.constructor(); const o = HC.whatObj; o.geometry.computeBoundingBox(); b0.copy(o.geometry.boundingBox.min).applyMatrix4(o.matrixWorld); b1.copy(o.geometry.boundingBox.max).applyMatrix4(o.matrixWorld); what = `${o.name || o.parent?.name || o.type} [${[b0.x, b0.y, b0.z].map((v) => v.toFixed(2))}]..[${[b1.x, b1.y, b1.z].map((v) => v.toFixed(2))}] inst ${!!o.isInstancedMesh} at ${JSON.stringify(k.at)} f${i}`; } }
      }
      let gap = null;
      if (!stood && c.anim !== 'wipe') { const sides = ['tinker', 'kneelWork', 'potting', 'search', 'use', 'pump', 'pumpGrip'].includes(c.anim) ? ['R', 'L'] : ['R']; gap = Math.max(...sides.map((s) => CT.handGap(n, s, CT.roots(), 0.8).d ?? 0.8)); }
      n.pos.set(keep.x, keep.y, keep.z); n.angle = keep.a; rig.root.visible = keep.vis; rig.lodN = keep.lod; rig.noFidget = keep.nf; if (!keep.par) rig.root.parent?.remove(rig.root);
      rig.standFor = null; rig.play('idle'); rig.root.position.copy(n.pos); rig.root.rotation.y = n.angle;
      const one = ONE_OFF[c.anim];
      if (one) { held = work; gap = stood ? null : gapMid; }   // (a one-off: judged in its middle)
      return { ...c, x: +c.x.toFixed(3), z: +c.z.toFixed(3), a: +(+c.a).toFixed(3), held: +held.toFixed(3), clip: +clip.toFixed(3), what, stood, gap: gap == null ? null : +gap.toFixed(3), one: !!one, tl: tl.join(' '), dg: dg.length ? dg.join(' ') : undefined, url };
    };
    // (a picture of the person at the prop: from before them and to one side, 2.6 m off, 0.7 m over the head, looking at
    //  the head; whatever drawn stands between the camera and the head — a wall, a ceiling, a shelf — hidden for the
    //  picture only, the hero too)
    HS2.snap = (n) => {
      const T3 = window.THREE_, rig = n.rig, V = T3.Vector3, ry = rig.root.rotation.y, hd = rig.j.head.getWorldPosition(new V());
      const hid = [], hide = (o) => { if (o.visible) { o.visible = false; hid.push(o); } };
      hide(G.hero.rig.root);
      // (from the front and to one side, 3.6 m off and 1 m over the head, a wide lens; what stands between the camera and
      //  the head or the body's middle is hidden for the picture only)
      const cp = new V(hd.x + Math.sin(ry + 0.9) * 3.6, hd.y + 1.0, hd.z + Math.cos(ry + 0.9) * 3.6), rc = new T3.Raycaster(); rc.camera = G.camera;
      const mid = rig.root.getWorldPosition(new V()); mid.y = (mid.y + hd.y) / 2;
      for (const tgt of [hd, mid]) for (let k = 0; k < 12; k++) {
        G.scene.updateMatrixWorld();
        const dir = tgt.clone().sub(cp), L = dir.length(); rc.set(cp, dir.normalize()); rc.far = L - 0.25;
        let hits = []; try { hits = rc.intersectObject(G.scene, true); } catch { hits = []; }
        const hit = hits.find((h) => { for (let o = h.object; o; o = o.parent) { if (o === rig.root) return false; if (!o.visible) return false; } return h.object.isMesh; });
        if (!hit) break;
        hide(hit.object);
      }
      const fov0 = G.camera.fov; G.camera.fov = 50; G.camera.updateProjectionMatrix();
      G.camera.position.copy(cp); G.camera.lookAt(hd.x, hd.y - 0.4, hd.z); G.camera.updateMatrixWorld(); G.renderer.render();
      const url = document.querySelector('canvas').toDataURL('image/jpeg', 0.88);
      for (const o of hid) o.visible = true;
      G.camera.fov = fov0; G.camera.updateProjectionMatrix();
      return url;
    };
    HS2.play = (c, shot = false) => {
      const r = G.npcs.find((x) => x.def.id === c.who), i = r.stops.findIndex((q) => q.id === c.stop), s = r.stops[i], dt = 1 / 30, h = G.hero;
      if (r._wh) { r._wh.plans?.clear(); r._wh.sig = -1; }
      WH.lookAhead?.(G, s.x, 0, s.z, s.a);
      r.rig.play('idle'); r.rig.update(dt, 0);
      r.wk = undefined; r.wkTry = false; r._onSlot = false; s._st = null;   // (as on a first arrival: no step in left from the pose's run, nor known from a visit)
      r.ri = i; r.pos.set(s.x, G.physics.groundAt(s.x, s.z, r.groundHint(s.x, s.z)), s.z); r.angle = r.targetAngle = s.a; r.sync(); r.arrived(s, true);
      const ha = s.a + 2.2, hx = s.x + Math.sin(ha) * 3.4, hz = s.z + Math.cos(ha) * 3.4, hy = G.physics.groundAt(hx, hz, r.pos.y + 0.5);
      const hold = () => { h.pos.set(hx, hy, hz); h.angle = Math.atan2(s.x - hx, s.z - hz); h.onGround = true; h.vy = 0; };
      // (PIN=who@stop[,…]: a neighbour put on its own stop for the run, the worst case of two who work side by side)
      const pins = (HS2.pin || []).map((k) => { const [w, id] = k.split('@'), q = G.npcs.find((x) => x.def.id === w), j = q?.stops?.findIndex((t) => t.id === id) ?? -1; if (!q || j < 0) return null; const t = q.stops[j]; q.ri = j; q.pos.set(t.x, G.physics.groundAt(t.x, t.z, q.groundHint(t.x, t.z)), t.z); q.angle = q.targetAngle = t.a; q.sync(); q.arrived(t, true); return q; }).filter(Boolean);
      hold(); if (G.camRig.lba) G.camRig.lba.init = false;
      G.step(dt); G.renderer.render();
      let T = null, at = null, clip = 0, held = 0, anims = new Set(), stood = false, gaps = [], trail = [], pic = null;
      const N = Math.round(4 / dt), work = r.actAnim(s);
      for (let k = 0; k < N; k++) {
        hold(); r.tmr = 999; for (const q of pins) q.tmr = 999; G.step(dt); if (G.state !== 'play') P.settle();
        if (k % 15 === 0) G.renderer.render(); else G.scene.updateMatrixWorld();
        if (!T || Math.hypot(r.pos.x - at.x, r.pos.z - at.z) > 0.05) { T = HC.tris(r, 1.8); at = { x: r.pos.x, z: r.pos.z }; }
        const d = HC.clip(r, T).d; clip = Math.max(clip, d); if (k * dt >= 1.5) held = Math.max(held, d);
        anims.add(r.rig.anim + (r.rig.standFor ? '!' : ''));
        if (k * dt >= 1.5 && r.rig.standFor === work) stood = true;
        if (window.DIAG && (k < 25 || k % 10 === 0)) { let nb = null; for (const o of G.npcs) if (o !== r && o.present !== false && o.pos) { const e = Math.hypot(o.pos.x - r.pos.x, o.pos.z - r.pos.z); if (!nb || e < nb[1]) nb = [o.def?.id, +e.toFixed(2)]; } trail.push([k, +r.pos.x.toFixed(3), +r.pos.z.toFixed(3), +r.angle.toFixed(2), r.st || '', r.wk ? `wk(${r.wk.x.toFixed(2)},${r.wk.z.toFixed(2)} in ${(+r.wk.in).toFixed(2)} go ${r.wk.go})` : String(r.wk), 'try ' + !!r.wkTry, r.rig.anim, 'sf ' + (r.rig.standFor || '-'), 'why ' + (r._wh?.why || '-'), 'st ' + (s._st ? JSON.stringify({ need: s._st.need, m: s._st.m && [+s._st.m.x.toFixed(2), +s._st.m.z.toFixed(2)] }) : '-'), 'nb ' + nb, +d.toFixed(2)].join(' ')); }
        if (shot && k === Math.round(3 / dt)) pic = HS2.snap(r);   // (the picture where the game holds him, 3 s in)
        if (k >= N - 30 && k % 8 === 0) gaps.push(CT.handGap(r, 'R', CT.roots(), 0.8).d ?? 0.8);
      }
      gaps.sort((a, b) => a - b);
      return { clip: +clip.toFixed(3), held: +held.toFixed(3), stood, anims: [...anims], pos: [+r.pos.x.toFixed(2), +r.pos.z.toFixed(2)], gap: gaps.length ? +gaps[Math.floor((gaps.length - 1) / 2)].toFixed(3) : null, ...(window.DIAG ? { trail } : {}), ...(pic ? { url: pic } : {}) };
    };
    // (the walk to the stop: from the round's stop before it, the route planned and walked as the game does, the hero
    //  6 m off both; up to 40 s. Arrived at the stop and dwelling, the stuck notes and replans of the way counted)
    HS2.walk = (c) => {
      const r = G.npcs.find((x) => x.def.id === c.who), i = r.stops.findIndex((q) => q.id === c.stop), s = r.stops[i], n = r.stops.length, dt = 1 / 20, h = G.hero;
      let p = (i - 1 + n) % n; for (let k = 1; k < n && (r.stops[p].seat || r.stops[p].door); k++) p = (i - 1 - k + n * 2) % n;
      const q = r.stops[p];
      if (p === i) return { skipped: 'one stop' };
      r.wk = undefined; r.wkTry = false; r._onSlot = false; s._st = null;
      r.ri = p; r.pos.set(q.x, G.physics.groundAt(q.x, q.z, r.groundHint(q.x, q.z)), q.z); r.angle = r.targetAngle = q.a; r.sync(); r.arrived(q, true);
      const L0 = r.log.length; r.log.push('-- walk');
      r.ri = i; r.planTo(s, null);
      const mx = (q.x + s.x) / 2, mz = (q.z + s.z) / 2, ha = Math.atan2(s.x - q.x, s.z - q.z) + Math.PI / 2, hx = mx + Math.sin(ha) * 6, hz = mz + Math.cos(ha) * 6, hy = G.physics.groundAt(hx, hz, r.pos.y + 0.5);
      let t = 0, at = null, maxRep = 0;
      for (let k = 0; k < 40 / dt; k++) {
        h.pos.set(hx, hy, hz); h.onGround = true; h.vy = 0;
        G.step(dt); if (k % 30 === 0) G.renderer.render(); else G.scene.updateMatrixWorld();
        maxRep = Math.max(maxRep, r.replans || 0); t += dt;
        if (r.ri !== i) break;
        if (r.st === 'dwell' && Math.hypot(r.pos.x - s.x, r.pos.z - s.z) < 0.6) { at = t; break; }
      }
      const log = r.log.slice(r.log.lastIndexOf('-- walk') + 1);
      return { from: q.id, arrived: at != null, t: at == null ? null : +at.toFixed(1), st: r.st, ri: r.ri === i, stuck: log.filter((l) => /stuck/.test(l)).length, gaveUp: log.some((l) => /gave the stop up/.test(l)), replans: maxRep, log: log.slice(-6) };
    };
    // (story/isleslife.js spotIn's tests of a spot in an island room: level, free, clear of the pieces by the plan, out of
    //  the door's way, not by a look)
    HS2.fitsIn = (id, x, z) => {
      const ph = G.physics, H = IHm.IH[id], F = H.frame, y = ph.groundAt(x, z, 1);
      return Math.abs(y) <= 0.3 && !ph.blockedAt(x, z, y + 0.3, 0.3) && IHm.ihClear(id, x, z, 0.1) && !(x - F.cx < F.LX + 2.0 && Math.abs(z - F.cz - F.doorZ) < 1.0) && !(H.looks || []).some((l) => Math.hypot(l.x - x, l.z - z) < 1.6);
    };
    HS2.search = (c, o0) => {
      const fx = Math.sin(c.a), fz = Math.cos(c.a), rx = Math.cos(c.a), rz = -Math.sin(c.a), y0 = G.physics.groundAt(c.x, c.z, (c.y ?? 1e9) + 0.4), C = [], ok = [];
      const GR = HS2.grid || { b: [0, 0.1, 0.2, 0.3, 0.45, 0.6, 0.75, 0.9], s: [0, 0.15, -0.15, 0.3, -0.3, 0.45, -0.45, 0.6, -0.6], t: [0, 0.15, -0.15, 0.3, -0.3, 0.45, -0.45] };
      for (const b of GR.b) for (const sd of GR.s) for (const t of GR.t) if (b || sd || t) C.push({ b, sd, t, cost: Math.abs(b) + Math.abs(sd) + Math.abs(t) * 0.6 });
      C.sort((p, q) => p.cost - q.cost);
      let tried = 0;
      for (const k of C) {
        const x = c.x - fx * k.b + rx * k.sd, z = c.z - fz * k.b + rz * k.sd, y = G.physics.groundAt(x, z, y0 + 0.4);
        if (Math.abs(y - y0) > 0.2 || G.physics.blockedAt(x, z, y, 0.25)) continue;
        if (c.room && !HS2.fitsIn(c.room, x, z)) continue;   // (an indoor person's spot: story/isleslife.js spotIn's own tests)
        if (++tried > (HS2.tries || 160)) break;
        const r = HS2.pose({ ...c, x, z, a: c.a + k.t });
        if (!r.stood && r.held <= 0.02 && (r.gap == null || r.gap <= 0.05 || (o0.gap != null && r.gap <= o0.gap + 0.005))) {
          // (a round's stop: then as the game plays it, the real stop moved for the run and put back. Taken only where the
          //  game keeps him on it — no step in to the thing, no shove off by a neighbour — with the head out and the hand on)
          let pl = null;
          if (c.step) {
            const n = G.npcs.find((q) => q.def.id === c.who), st = n.stops.find((q) => q.id === c.stop), keep = { x: st.x, z: st.z, a: st.a };
            Object.assign(st, { x, z, a: c.a + k.t }); pl = HS2.play(c); Object.assign(st, keep); delete pl.trail;
            const off = Math.hypot(pl.pos[0] - x, pl.pos[1] - z);
            if (pl.stood || pl.held > 0.02 || off > 0.08 || (pl.gap != null && pl.gap > 0.05)) { HS2.rejected = (HS2.rejected || 0) + 1; continue; }
            pl.off = +off.toFixed(3);
          }
          ok.push({ b: k.b, s: k.sd, t: k.t, held: r.held, clip: r.clip, gap: r.gap, ...(pl ? { play: pl } : {}) });
        }
        if (ok.length >= (HS2.tries ? 40 : 12)) break;
      }
      return { tried, playRejected: HS2.rejected || 0, ok: ok.sort((p, q) => p.clip - q.clip || (p.b + Math.abs(p.s) + Math.abs(p.t)) - (q.b + Math.abs(q.s) + Math.abs(q.t))).slice(0, 8) };
    };
    return { npcs: G.npcs.length, headspread: HS.HEADSPREAD ?? null };
  }, [areas, !!process.env.DIAG]);
}

const measure = async (old) => {
  const out = {};
  const groups = new Map();
  for (const c of CASES) if (!SEL || SEL.test(c.k)) { const g = c.st + '|' + c.areas.join(','); if (!groups.has(g)) groups.set(g, []); groups.get(g).push(c); }
  for (const [g, list] of groups) {
    const [st, areas] = [+g.split('|')[0], g.split('|')[1].split(',').filter(Boolean)];
    const info = await boot(old, areas);
    if (!old && info.headspread !== true) console.log('NOTE the switch is not on: ', info);
    const [key, flags] = STATES[st];
    const res = await ev(async ([key, flags, list, shots, SEARCH, grid, tries, ANIMS, PIN, WALK]) => {
      HS2.grid = grid; HS2.tries = tries; HS2.pin = PIN;
      setChapter(key, flags);
      game.renderer.render();
      const r = [];
      for (const c of list) {
        const [who, stop] = c.k.split('@');
        const n = game.npcs.find((x) => x.def.id === who);
        if (!n) { r.push({ k: c.k, missing: 'no such person' }); continue; }
        // (to the person's scene: an indoor one's room, else where they stand)
        const s0 = HS2.stops(who).find((q) => q.stop === stop) || n.pos;
        // (an island's or a street's resident: their own area — sceneOf takes the first outdoor area within 400 m, and the
        //  islands stand 330 m apart; a room's person: their room)
        const R = game.regions, scene = (n.def.area && R.built(n.def.area)) ? n.def.area : (n.def.room && R.built(n.def.room)) ? n.def.room : R.sceneOf(s0.x, s0.z);
        HS2.go(scene, s0.x + 2.5, s0.z + 2.5);
        const s = HS2.stops(who).find((q) => q.stop === stop);
        if (s && ANIMS[c.k]) s.anim = ANIMS[c.k];
        if (s && c.room) s.room = c.room;
        if (!s) { r.push({ k: c.k, missing: 'no such stop now', have: HS2.stops(who).map((q) => q.stop), scene: game.room?.id ?? 'citadel', present: n.present }); continue; }
        if (!game.room || game.room.outdoor) HS2.go(scene, s.x + 3 * Math.sin(s.a + 2.6), s.z + 3 * Math.cos(s.a + 2.6));
        game.renderer.render();
        const o = HS2.pose(s, shots);
        o.k = c.k;
        // (a round's stop, also as the game plays it: tests/gar613.mjs PROBE's way — the resident put on the stop as it
        //  arrives, the game stepped 4 s with the hero by; the step in, the hands' layer and the head's lift all the game's)
        HS2.pin = c.pin || PIN;
        if (s.step && !SEARCH.includes(c.k) && WALK) o.walk = HS2.walk(s);
        if (s.step && !SEARCH.includes(c.k)) { o.play = HS2.play(s, shots); if (o.play.url) { o.url = o.play.url; delete o.play.url; } }
        if (window.DIAG && c.room) { const q = (p) => p && { x: +(+p.x).toFixed(3), z: +(+p.z).toFixed(3), a: +(+p.a).toFixed(3), anim: p.anim }; let f = null, mv = null; try { f = q(game.story.islife.place(who)); } catch (e) { f = String(e); } try { const P = n.placed, piece = window.IHm.IH[c.room]?.placed?.map((p) => p.name + '@' + p.x.toFixed(2) + ',' + p.z.toFixed(2) + ',' + (+p.ry).toFixed(2)); mv = q(HS.headSpot(who, 'floor', { x: P.x, z: P.z, a: P.a })); o.dbg2 = { mv, fits: mv && HS2.fitsIn(c.room, mv.x, mv.z), pieces: piece, door: window.IHm.IH[c.room]?.frame, looks: window.IHm.IH[c.room]?.looks?.map((l) => [l.x, l.z]) }; } catch (e) { o.dbg2 = String(e); } o.dbg = { placed: q(n.placed), fresh: f, room: game.room?.id, hook: HS.HEADSPREAD }; }
        if (SEARCH.includes(c.k)) o.search = HS2.search(s, o);
        r.push(o);
      }
      return r;
    }, [key, flags, list, !!SHOTS, (process.env.SEARCHIN === 'old') === !!old ? SEARCH : [], GRID, +process.env.TRIES || 0, ANIMS, (process.env.PIN || '').split(',').filter(Boolean), process.env.WALK !== '0']);
    for (const o of res) {
      if (o.url) { fs.writeFileSync(path.join(SHOTS, `${o.k.replace('@', '-')}${old ? '-old' : ''}.jpg`), Buffer.from(o.url.split(',')[1], 'base64')); delete o.url; }
      out[o.k] = o;
      console.log(`MEASURE ${old ? 'old' : 'new'} ${o.k}`, JSON.stringify(o));
      if (o.search) console.log(`SEARCH ${o.k} tried ${o.search.tried}: ${JSON.stringify(o.search.ok)}`);
    }
  }
  return out;
};

const N = process.env.NEW === '0' ? {} : await measure(false);
const O = process.env.OLD === '0' ? null : await measure(true);
const cm = (v) => (v == null ? '-' : (v * 100).toFixed(1));
console.log('\ncase | pose: held old -> new (cm) | deepest frame old -> new | hand gap old -> new | played: held old -> new, deepest old -> new | moved (m)');
for (const c of CASES) {
  if (SEL && !SEL.test(c.k)) continue;
  const n = N[c.k], o = O?.[c.k];
  if (!n || n.missing) { check(`${c.k}: the case is there in the new run`, false, n); continue; }
  const mv = o && !o.missing ? Math.hypot(n.x - o.x, n.z - o.z) : null, P = n.play, PO = o?.play;
  console.log(`${c.k} | ${cm(o?.held)} -> ${cm(n.held)} | ${cm(o?.clip)} -> ${cm(n.clip)} | ${cm(o?.gap)} -> ${cm(n.gap)} | ${P ? `${cm(PO?.held)} -> ${cm(P.held)}, ${cm(PO?.clip)} -> ${cm(P.clip)}` : '-'} | ${mv == null ? '-' : mv.toFixed(2)}${c.open ? ' | OPEN: ' + c.open : ''}`);
  // (a case left open — no stop change within the rules clears it: the reason is printed; it must only be no worse)
  if (c.open) {
    // (its stop is the same in both runs, so the two depths differ only by the measure's own spread: a one-off's middle
    //  frame, a neighbour's place; the check is that nothing moved it)
    if (o && !o.missing) check(`${c.k} (open: ${c.open}): left as it was (the stop unchanged: ${mv.toFixed(3)} m; held ${cm(o.held)} / ${cm(n.held)} cm)`, mv < 0.005 && Math.abs(Math.atan2(Math.sin(n.a - o.a), Math.cos(n.a - o.a))) < 0.005, { held: n.held, old: o.held, play: P, oldPlay: PO });
    continue;
  }
  // (a round's stop: as the game plays it decides — the pose alone, placed in one go, can find the thing a hair out of
  //  reach that the walker, arriving, works at)
  check(`${c.k}: the work pose plays (not stood down${P ? ', as the game plays it' : ''})`, P ? !P.stood && P.anims.includes(n.anim) && (P.gap == null || P.gap <= 0.05) : !n.stood, { anim: n.anim, poseStood: n.stood, play: P?.anims, gap: P?.gap });
  check(`${c.k}: the head held in at most ${CLIP * 100} cm once the pose is in (${cm(n.held)} cm${o ? `; old ${cm(o.held)}` : ''})`, n.held <= CLIP, { held: n.held, old: o?.held });
  if (P) check(`${c.k}: as the game plays it, the head held in at most ${CLIP * 100} cm from 1.5 s after the arrival (${cm(P.held)} cm${PO ? `; old ${cm(PO.held)}` : ''})`, P.held <= CLIP, { play: P, old: PO });
  if (o && !o.missing) {
    check(`${c.k}: the deepest frame no deeper than old (${cm(n.clip)} vs ${cm(o.clip)} cm)`, n.clip <= o.clip + 0.01 && (!P || !PO || P.clip <= PO.clip + 0.01), { clip: n.clip, old: o.clip, play: P?.clip, oldPlay: PO?.clip, tl: n.tl });
    if (c.peak) check(`${c.k}: the way in no longer dips (deepest frame at most 30 cm: ${cm(n.clip)})`, n.clip <= 0.3 && (!P || P.clip <= 0.3), { tl: n.tl, old: o.tl, play: P?.clip });
    check(`${c.k}: the working hand no farther off than old, or within 5 cm (${cm(n.gap)} vs ${cm(o.gap)} cm)`, n.gap == null || n.gap <= 0.05 || n.gap <= (o.gap ?? 0) + 0.005, { gap: n.gap, old: o.gap, play: P?.gap });
    if (n.walk && !n.walk.skipped) check(`${c.k}: walked to from its round's stop before (${n.walk.from}): arrives, not stuck more than old, not given up (${n.walk.t ?? '-'} s, stuck ${n.walk.stuck} / old ${o.walk?.stuck ?? '-'})`, n.walk.arrived && !n.walk.gaveUp && n.walk.stuck <= (o.walk?.stuck ?? 0), { walk: n.walk, old: o.walk });
    const turn = Math.abs(Math.atan2(Math.sin(n.a - o.a), Math.cos(n.a - o.a)));
    check(`${c.k}: the stop within ${MOVE} m and ${TURN} rad of old (it still faces and works at the same thing: ${mv.toFixed(2)} m, ${turn.toFixed(2)} rad)`, mv <= MOVE && turn <= TURN + 1e-3, { new: [n.x, n.z, n.a], old: [o.x, o.z, o.a] });
  }
}
done();
await browser.close();
