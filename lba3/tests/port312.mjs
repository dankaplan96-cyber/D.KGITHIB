// PORT-312 (PLAY-101 item 2, docs/lba-maturity/PORT-312.md): "the ship at the spaceport covers half the view" at
// Zeelich Spaceport's gate (GATE · PAD 1), boarding and on arrival. The fix moves the staging, not the camera: the
// ship's pad and the deck's south end go 4 m further out (travel.js ZPORT), so the strip between the terminal's gate and
// the hull is about 7 m wide instead of 3 (Citadel's gate has about 8 m to its smaller ship). `?port312=old`: the old
// staging. This suite runs one fixed flow twice, in a page as shipped and in a page opened with ?port312=old:
//   1. ?port312=old is the old camera to the centimetre: the camera positions this flow had on the base build
//      (9ca28660, the table HULL-311 recorded with the same flow: BASE below).
//   2. Citadel Spaceport is unchanged (the gate and Doran's talk: the same camera in both pages).
//   3. Zeelich, Follow at Far (the default), Classic (the pass rules were set before the measured run):
//      - standing on the strip facing the gate (z-stand-face-gate), the arrival with the after-talk hold run out
//        (z-after-9s), the arrival replayed 1.5 s on (z-replay-1.5s): tilt <= 45°, arm >= 5 m, the ship's share of the
//        frame <= 0.10; his head and chest in the frame, not behind a solid, and no person's drawn body over his head
//        or chest (rays to his head, chest and hips against the people's meshes; added after the first full run, where
//        a 0.55 m cylinder missed what the pictures showed: stricter, not looser);
//      - boarding, out of the terminal's gate facing the ship (z-board): the ship's share <= 0.10 and at most half the
//        old share; he is in the frame. The tilt is reported, not judged: his back is 1.2 m from the terminal's wall
//        in both stagings (Citadel's gate, the model, is 52.7° with 6 % ship);
//      - the arrival's talk shots (z-arrive-line0/1) are pictured and reported, not judged.
//   4. The ship's share is rays from the lens through a 32 × 18 grid that hit the ship's meshes (as HULL-311).
//   5. Geometry: the Zeelich group's meshes as built (a fresh page per flag): the same list and triangles in both. (It
//      was first counted late in the flow, where what the story adds at run time differs: that count is reported.)
//   6. Motion (per drawn frame, 60 fps; Classic): walking the strip, turning on the spot: the worst frame, new against
//      old (under 6°/frame, or within 1.5 × old's worst + 1°).
//   7. The arrival film (Zeelich → Citadel → Zeelich by the pads' menus, films on): frames every 0.25 s of the arrival
//      film to play (pictured; tools/port312-film-strip.py). Judged (second pass): he is first seen at the ship's rim
//      (<= 5.6 m from the pad's middle) and the film ends with him on the landing.
//   8. Old saves (a page reload, Continue) on the old deck's south end where the ship stands now: in play, on the
//      floor, airside, out of the ship's collider.
// Raw pictures in captures/port-312/raw/ (OUT=...), new-* and old-*; tools/port312-sheet.py makes the sheet.
// Evidence: automated runtime only (SwiftShader, headless Chromium; staged positions, the harness's walk and keys).
import { launch, open, menu, checker } from './lib/boot.mjs';
import fs from 'node:fs';
const { check, done } = checker({ info: 'always' });
const OUT = process.env.OUT || 'captures/port-312/raw';
fs.mkdirSync(OUT, { recursive: true });
const C1 = { c1_started: true, c1_home: true, c1_arrived: true, c1_task: true, c1_water: true, c1_tour: true, c1_needZoe: true, c1_zoeStart: true, c1_zoeDone: true, c1_plan: true, c1_veskGone: true, c1_radio: true, c1_ship: true, c1_errand: true, c1_form: true };
// (HULL-311's record of this flow on the base build 9ca28660, Follow Far Classic, 960 × 540)
const BASE = {
  'c-gate': [-8.18, 8.77, 40], 'c-board-talk': [-5.41, 5.83, 42.3],
  'z-arrive-line0': [2401.31, 11.21, 42.07], 'z-arrive-line1': [2398.06, 8.96, 39.16], 'z-after': [2400.96, 9.08, 40.79],
  'z-stand-face-gate': [2400.5, 11.43, 41.5], 'z-stand-face-ship': [2389.89, 14.92, 35.5], 'z-stand-face-east': [2386.57, 12.55, 37.72],
  'z-walk-to-gate': [2389.27, 11.78, 35.68], 'z-walk-east': [2390.48, 12.47, 37.05],
};
const STANDS = ['z-stand-face-gate', 'z-after-9s', 'z-replay-1.5s'];
const SHOTS = !process.env.NOSHOTS;

// the meshes under a group: their paths (names) and triangles, sorted
const GEO_FN = `window.GEO = (root) => { const L = []; let tris = 0; root.traverse((o) => { if (!o.isMesh) return; const g = o.geometry, t = (g.index ? g.index.count / 3 : (g.attributes.position?.count ?? 0) / 3) * (o.isInstancedMesh ? o.count : 1); tris += t; let p = o; const path = []; while (p && p !== root) { path.push(p.name || p.type); p = p.parent; } L.push(path.reverse().join('/') + ' ' + t); }); return { meshes: L.length, tris, list: L.sort() }; };`;
async function flow(tag, query) {
  const { browser, page } = await launch({ width: 960, height: 540 });
  await page.addInitScript(GEO_FN);
  page.setDefaultTimeout(600000);
  const ev = (f, a) => page.evaluate(f, a);
  await open(page, '?nocine' + query); await menu(page, 'new');
  await ev(async (C1) => { const G = game, f = G.flags; P.settle(); Object.assign(f, { prologueDone: true, intro: true, chapterKey: 'project' }, C1); f.chapter = G.story.chapters.findIndex((c) => c.key === 'project'); G.hero.hasBall = true; G.story.refreshCast(); P.settle();
    G.settings.camera = 'follow'; G.settings.camDist = 'far'; G.settings.controls = 'classic'; G.settings.autoControls = 'off'; G.applySettings();
    window.__T = await import('/vendor/three/build/three.module.min.js'); }, C1);
  await ev(() => {
    window.V = () => {
      const G = game, c = G.camera, h = G.hero, R = G.camRig, T = window.__T; c.updateMatrixWorld();
      const dx = c.position.x - h.pos.x, dy = c.position.y - (h.pos.y + 1.0), dz = c.position.z - h.pos.z, d = Math.hypot(dx, dz);
      // his head and chest: in the frame; behind someone (an upright cylinder of the person's radius, at least 0.55 m, 2.1 m tall)
      const seen = []; let people = 0;
      for (const y of [1.55, 1.05]) {
        const p = new T.Vector3(h.pos.x, h.pos.y + y, h.pos.z), q = p.clone().project(c); let by = null;
        for (const n of G.npcs) { if (!n.present) continue; const ox = n.pos.x, oz = n.pos.z, rr = Math.max(0.55, n.radius || 0); if (Math.hypot(ox - h.pos.x, oz - h.pos.z) < 0.3) continue;
          for (let s = 0.05; s < 0.97; s += 0.03) { const x = c.position.x + (p.x - c.position.x) * s, yy = c.position.y + (p.y - c.position.y) * s, z = c.position.z + (p.z - c.position.z) * s; if (Math.hypot(x - ox, z - oz) < rr && yy > n.pos.y && yy < n.pos.y + 2.1) { by = n.def.id; break; } } if (by) break; }
        if (by) people++;
        seen.push((Math.abs(q.x) < 0.95 && Math.abs(q.y) < 0.95 && q.z < 1 ? 'on' : 'OFF') + (by ? '/behind:' + by : ''));
      }
      const solid = !R._sees(c.position, h.pos);
      // (and by their drawn bodies: rays from the lens to his head, chest and hips that hit a person's meshes first)
      const rc0 = new T.Raycaster(); rc0.layers.enableAll(); const pm = [], pmask = [];
      for (const n of G.npcs) { if (!n.present || !n.rig?.root?.visible || Math.hypot(n.pos.x - h.pos.x, n.pos.z - h.pos.z) > 12) continue; n.rig.root.updateMatrixWorld(true); n.rig.root.traverse((o) => { if (o.isMesh && o.visible) { pmask.push([o, o.layers.mask]); o.layers.mask = 1; o.userData._who = n.def.id; pm.push(o); } }); }
      const hidden = [];
      for (const y of [1.55, 1.05, 0.6]) { const p = new T.Vector3(h.pos.x, h.pos.y + y, h.pos.z), dist = p.distanceTo(c.position); rc0.set(c.position, p.clone().sub(c.position).normalize()); rc0.far = dist - 0.15; const hit = rc0.intersectObjects(pm, false)[0]; hidden.push(hit ? hit.object.userData._who : '-'); }
      for (const [o, m] of pmask) o.layers.mask = m;
      const ship = G.room?.id === 'zeelich' ? G.travel?.vehicles?.zeelich_port : !G.room ? G.world.spaceport?.ship : null;
      let share = null;
      if (ship) { const rc = new T.Raycaster(), v = new T.Vector2(); rc.layers.enableAll(); const ms = [], masks = []; ship.traverse((o) => { if (o.isMesh) { masks.push([o, o.layers.mask]); o.layers.mask = 1; ms.push(o); } }); let n = 0, k = 0; ship.updateMatrixWorld(true);   // (the drawn ship is a static batch's copy: its own meshes are kept off every layer)
        for (let i = 0; i < 32; i++) for (let j = 0; j < 18; j++) { v.set(((i + 0.5) / 32) * 2 - 1, ((j + 0.5) / 18) * 2 - 1); rc.setFromCamera(v, c); n++; if (rc.intersectObjects(ms, false).length) k++; }
        for (const [o, m] of masks) o.layers.mask = m;
        share = +(k / n).toFixed(3); }
      const near = G.npcs.filter((n) => n.present && Math.hypot(n.pos.x - h.pos.x, n.pos.z - h.pos.z) < 6).map((n) => [n.def.id, +n.pos.x.toFixed(2), +n.pos.z.toFixed(2)]);
      return { st: G.state, room: G.room?.id ?? 'citadel', hero: [h.pos.x, h.pos.y, h.pos.z, h.angle].map((u) => +u.toFixed(2)), cam: [c.position.x, c.position.y, c.position.z].map((u) => +u.toFixed(2)), tilt: +(Math.atan2(dy, d) * 180 / Math.PI).toFixed(1), arm: +d.toFixed(2), seen: seen.join(' '), people, hidden: hidden.join(' '), solid, share, near };
    };
    window.REC = (secs, keys = []) => {
      const G = game, c = G.camera, T = window.__T, I = G.input, F = [];
      for (const k of keys) I.keys.add(k);
      let p0 = c.position.clone(), d0 = c.getWorldDirection(new T.Vector3());
      for (let i = 0; i < secs * 60; i++) { G.frame(1 / 60, false); const p = c.position.clone(), d = c.getWorldDirection(new T.Vector3()); F.push([Math.acos(Math.max(-1, Math.min(1, d.dot(d0)))) * 180 / Math.PI, p.distanceTo(p0)]); p0 = p; d0 = d; }
      for (const k of keys) I.keys.delete(k);
      return { turn: +Math.max(...F.map((f) => f[0])).toFixed(2), step: +Math.max(...F.map((f) => f[1])).toFixed(3) };
    };
  });
  const R = {};
  const shot = async (name, pic = true) => { await ev(() => { for (let i = 0; i < 2; i++) game.frame(1 / 60, true); }); const v = await ev(() => V()); if (pic && SHOTS) await page.screenshot({ path: `${OUT}/${tag}-${name}.jpg`, type: 'jpeg', quality: 85, timeout: 240000 }); console.log(tag, name, JSON.stringify(v)); R[name] = v; return v; };
  // ---- (HULL-311's flow to its last base frame, unchanged) Citadel: out of the terminal's gate, Doran's talk by E
  await ev(async () => { const G = game; G.exitRoom({ x: -22, z: 40, a: Math.PI / 2 }, true, true); P.settle(); P.enter('terminal'); P.settle();
    const TT = (await import('/src/game/terminal.js')).TERMINAL; P.through(TT.gate.x, TT.gate.z); for (let i = 0; i < 20; i++) G.step(0.1); });
  await shot('c-gate');
  await ev(() => { const G = game, d = P.npc('doran'); P.go(d.pos.x, d.pos.z, { tol: 1.3, maxT: 30, stopWhen: () => P.target()?.id === 'doran' }); P.face(d.pos.x, d.pos.z); for (let i = 0; i < 20; i++) G.step(0.1); P.tap('KeyE', 0.1); for (let i = 0; i < 40; i++) game.frame(1 / 60, false); });
  await shot('c-board-talk');
  let n = 0;
  for (let k = 0; k < 400 && n < 4; k++) {
    const s = await ev(() => { const G = game; if (G.state === 'dialog') P.tap('KeyE', 0.05); else G.step(0.1); for (let i = 0; i < 30; i++) G.frame(1 / 60, false); return { st: G.state, room: G.room?.id }; });
    if (s.room === 'zeelich' && s.st === 'dialog') { if (n < 2) await shot('z-arrive-line' + n); else await ev(() => { for (let i = 0; i < 2; i++) game.frame(1 / 60, true); }); n++; }
  }
  await ev(() => P.settle());
  await shot('z-after');
  for (const [nm, a] of [['face-gate', Math.PI], ['face-ship', 0], ['face-east', Math.PI / 2]]) {
    await ev((a) => { const G = game, h = G.hero; h.angle = a; h.resetMotion(); G.camRig.snap?.(); for (let i = 0; i < 180; i++) G.frame(1 / 60, false); }, a);
    await shot('z-stand-' + nm);
  }
  await ev(() => { const G = game, h = G.hero, S = G.room.spaceport; h.pos.x = S.gate.x - 3; h.pos.z = S.gate.z + 3.0; h.angle = Math.PI; G.camRig.snap?.(); for (let i = 0; i < 60; i++) G.frame(1 / 60, false); P.go(S.gate.x, S.gate.z + 1.4, { tol: 0.4, maxT: 10 }); for (let i = 0; i < 6; i++) G.frame(1 / 60, false); });
  await shot('z-walk-to-gate');
  await ev(() => { const G = game, S = G.room.spaceport; P.go(S.gate.x + 4, S.gate.z + 1.8, { tol: 0.4, maxT: 10 }); });
  await shot('z-walk-east');
  // ---- (HULL-311's further frames) the landing spot facing the gate, the after-talk hold run out; boarding
  await ev(() => { const G = game, h = G.hero, L = G.room.spaceport.landing; h.pos.x = L.x; h.pos.z = L.z; h.angle = L.a; h.resetMotion(); G.camRig.snap?.(); for (let i = 0; i < 540; i++) G.frame(1 / 60, false); });
  await shot('z-after-9s');
  await ev(() => { const G = game; G.enterRoom('zterminal', null, true, true); P.settle(); P.exitTo('zterminal-gate'); for (let i = 0; i < 90; i++) G.frame(1 / 60, false); });
  await shot('z-board');
  // geometry: the Zeelich group's meshes and triangles
  const geo = await ev(() => GEO(game.regions.built('zeelich').group));
  console.log(tag, 'geometry', JSON.stringify(geo));
  // motion, Classic: Up held along the strip from west of the gate; a turn on the spot at the landing
  const S = await ev(() => { const S = game.room.spaceport; return { gx: S.gate.x, gz: S.gate.z, lx: S.landing.x, lz: S.landing.z }; });
  const motion = {};
  motion.walk = await ev(([x, z]) => { const G = game, h = G.hero; h.pos.set(x, h.pos.y, z); h.angle = Math.PI / 2; h.resetMotion(); G.camRig.snap?.(); for (let i = 0; i < 60; i++) G.frame(1 / 60, false); return REC(4, ['ArrowUp']); }, [S.gx - 8.5, S.gz + 1.7]);
  motion.turn = await ev(([x, z]) => { const G = game, h = G.hero; h.pos.set(x, h.pos.y, z); h.angle = Math.PI; h.resetMotion(); G.camRig.snap?.(); for (let i = 0; i < 60; i++) G.frame(1 / 60, false); return REC(3, ['ArrowLeft']); }, [S.lx, S.lz]);
  motion.toShip = await ev(([x, z]) => { const G = game, h = G.hero; h.pos.set(x, h.pos.y, z); h.angle = 0; h.resetMotion(); G.camRig.snap?.(); for (let i = 0; i < 60; i++) G.frame(1 / 60, false); return REC(3, ['ArrowUp']); }, [S.gx, S.gz + 1.4]);
  console.log(tag, 'motion', JSON.stringify(motion));
  // the arrival once more (staged: the chapter's own begin(), its talks read out by E)
  await ev(() => { const G = game, f = G.flags; f.c2_planTaken = false; f.c2_started = false; G.story.cur.begin(); P.settle(); });
  await shot('z-replay-after', false);
  await ev(() => { for (let i = 0; i < 90; i++) game.frame(1 / 60, false); });
  await shot('z-replay-1.5s');
  await ev(() => { for (let i = 0; i < 90; i++) game.frame(1 / 60, false); });
  await shot('z-replay-3s', false);
  await browser.close();
  return { R, motion, geo };
}

// the arrival film (films on, as tests/story-journeys.mjs does): Zeelich → Citadel → Zeelich by the pads' menus, the
// menu's item clicked and the game stepped by hand from there (P.menuPick would play the whole film through at once)
async function filmRun(tag, query) {
  const { browser, page } = await launch({ width: 960, height: 540 });
  page.setDefaultTimeout(600000);
  const ev = (f, a) => page.evaluate(f, a);
  await open(page, '?nocine' + query); await menu(page, 'new');
  await ev(() => { const G = game, f = G.flags; P.settle(); Object.assign(f, { prologueDone: true, intro: true, chapterKey: 'dig', c1_ship: false }); f.chapter = G.story.chapters.findIndex((c) => c.key === 'dig'); G.hero.hasBall = true; G.regions.ensure('zeelich', 'test'); G.story.refreshCast(); P.settle();
    G.settings.camera = 'follow'; G.settings.camDist = 'far'; G.settings.controls = 'classic'; G.settings.autoControls = 'off'; G.applySettings();
    const L = G.regions.built('zeelich').spaceport.landing; G.enterRoom('zeelich', { ...L }, true); P.settle(); G.step(0.1); });
  const fly = (pick, which, films) => ev(([pick, which, films]) => { const G = game, p = which === 'zport' ? G.regions.built('zeelich').spaceport.pad : G.world.spaceport.pad;
    const ready = () => P.target()?.kind === 'isleShuttle';
    P.go(p.x, p.z, { tol: which === 'zport' ? 5.2 : 3.8, stopWhen: ready, maxT: 120 }); P.face(p.x, p.z); if (!ready()) return { fail: 'no prompt', at: [G.hero.pos.x, G.hero.pos.z] };
    P.tap('KeyE', 0.1); const items = [...document.querySelectorAll('#shop .item')].map((b) => b.querySelector('span').textContent); const i = items.findIndex((x) => x.startsWith(pick));
    if (i < 0) { document.querySelector('#shop .leave')?.click(); P.settle(); return { items, picked: false }; }
    G.travel.films.on = films; document.querySelector(`#shop .item[data-i="${i}"]`).click(); return { items, picked: true }; }, [pick, which, films]);
  const f1 = await fly('Twinsun', 'zport', false); await ev(() => { game.step(0.2); P.settle(60); });
  const f2 = await fly('Zeelich', 'main', true);
  const film = [];
  for (let k = 0; k < 600; k++) {
    const s = await ev(() => { const G = game; for (let i = 0; i < 15; i++) { if (G.state === 'dialog') G.input.taps.add('KeyE'); G.frame(1 / 60, false); } const h = G.hero, c = G.camera, S = G.room?.spaceport, rp = h.rig.root.position, e = G.travel.films.log.at(-1);
      return { st: G.state, arrive: !!G.cine && e?.part === 'arrive', t: +(G.cine?.t ?? -1).toFixed(2), room: G.room?.id ?? 'citadel', vis: h.rig.root.visible, rig: [rp.x, rp.z].map((u) => +u.toFixed(2)), cam: [c.position.x, c.position.y, c.position.z].map((u) => +u.toFixed(2)), filmCam: e?.cam, toPad: S ? +Math.hypot(rp.x - S.pad.x, rp.z - S.pad.z).toFixed(2) : null }; }).catch((e) => ({ err: e.message }));
    if (s.err) { console.log(tag, 'film error', s.err); break; }
    if (s.arrive || film.length) {
      const i = film.length; film.push(s);
      if (SHOTS && i < 40) { await ev(() => game.frame(1 / 60, true)); await page.screenshot({ path: `${OUT}/${tag}-film-${String(i).padStart(2, '0')}.jpg`, type: 'jpeg', quality: 80 }); }
      if (!s.arrive && s.st === 'play') break;
    }
  }
  const firstSeen = film.find((s) => s.vis);
  // (every sample, for the strip (tools/port312-film-strip.py): film time, his body shown, where it is, from the pad's middle)
  const out = { f1, f2, n: film.length, firstSeen, last: film[film.length - 1], filmCam: film.find((s) => s.filmCam)?.filmCam, samples: film.map((s) => [s.t, s.vis ? 1 : 0, s.toPad, s.st]) };
  console.log(tag, 'film', JSON.stringify(out));
  await browser.close();
  return out;
}

// geometry as built: a fresh page per flag, Zeelich built, its group's meshes (path and triangles) listed
async function geoRun() {
  const { browser, page } = await launch({ width: 640, height: 360 });
  await page.addInitScript(GEO_FN);
  page.setDefaultTimeout(600000);
  const ev = (f, a) => page.evaluate(f, a);
  const out = {};
  for (const [tag, q] of [['old', '&port312=old'], ['new', '']]) {
    await open(page, '?nocine' + q); await menu(page, 'new');
    out[tag] = await ev(() => { const G = game; P.settle(); G.regions.ensure('zeelich', 'test'); return GEO(G.regions.built('zeelich').group); });
  }
  await browser.close();
  console.log('geometry as built', JSON.stringify({ old: [out.old.meshes, out.old.tris], new: [out.new.meshes, out.new.tris] }));
  return out;
}

// old saves on the old deck's south end (the page reloaded, Continue)
async function saves() {
  const { browser, page } = await launch({ width: 960, height: 540 });
  page.setDefaultTimeout(600000);
  const ev = (f, a) => page.evaluate(f, a);
  await open(page, '?nocine'); await menu(page, 'new');
  const out = [];
  for (const [x, z] of [[-4, 50.0], [0, 49.5], [-8.5, 50.4], [-4, 44.0], [-4, 39.0]]) {
    await ev(([x, z]) => { const G = game, f = G.flags; P.settle(); Object.assign(f, { prologueDone: true, intro: true, chapterKey: 'dig', c1_ship: false }); f.chapter = G.story.chapters.findIndex((c) => c.key === 'dig'); G.regions.ensure('zeelich', 'test'); G.story.refreshCast(); P.settle();
      G.enterRoom('zeelich', { x: 2400 - 4, z: 39, a: 0 }, true); P.settle(); const s = G.stamp(G.snapshot()); s.room = 'zeelich'; s.hero.x = 2400 + x; s.hero.z = z; localStorage.setItem('lba3_save_v1', JSON.stringify(s)); }, [x, z]);
    await open(page, '?nocine'); await menu(page, 'continue');
    const r = await ev(() => { const G = game, h = G.hero; for (let i = 0; i < 30; i++) { G.step(0.1); if (G.state !== 'play') P.settle(); }
      const S = G.room?.spaceport; if (!S) return { state: G.state, room: G.room?.id };
      const dPad = Math.hypot(h.pos.x - S.pad.x, h.pos.z - S.pad.z), ship = G.physics.near(S.pad.x, S.pad.z).find((c) => c.type === 'cyl' && c.noStand && Math.hypot(c.x - S.pad.x, c.z - S.pad.z) < 0.01);
      return { state: G.state, room: G.room?.id, at: [+(h.pos.x - 2400).toFixed(2), +h.pos.z.toFixed(2), +h.pos.y.toFixed(2)], onFloor: h.pos.y > S.deck.y - 0.05 && h.pos.y < S.deck.y + 0.35, airside: S.airside(h.pos.x, h.pos.z), dPad: +dPad.toFixed(2), shipR: ship?.r ?? null }; });
    out.push({ save: [x, z], ...r });
    console.log('save', JSON.stringify(out[out.length - 1]));
  }
  await browser.close();
  return out;
}

// ONLY=new,old,film,geo,saves (all by default); a part not run is read from OUT/results.json if there. FROM=<results.json>:
// judge a saved run again without a browser.
const ONLY = (process.env.ONLY || 'new,old,film,geo,saves').split(','), FROM = process.env.FROM ? JSON.parse(fs.readFileSync(process.env.FROM, 'utf8')) : null;
const PREV = FROM || (fs.existsSync(`${OUT}/results.json`) ? JSON.parse(fs.readFileSync(`${OUT}/results.json`, 'utf8')) : {});
const run = (k, f) => (!FROM && ONLY.includes(k) ? f() : PREV[k] ?? null);
const NEW = await run('new', () => flow('new', ''));
const OLD = await run('old', () => flow('old', '&port312=old'));
const FILM = await run('film', async () => ({ new: await filmRun('new', ''), old: await filmRun('old', '&port312=old') }));
const GEO = await run('geo', () => geoRun());
const SAVES = await run('saves', () => saves());
if (!FROM) fs.writeFileSync(`${OUT}/results.json`, JSON.stringify({ new: NEW, old: OLD, film: FILM, geo: GEO, saves: SAVES }, null, 1));
const eq = (a, b, tol = 0.021) => a && b && a.every((u, i) => Math.abs(u - b[i]) < tol);
const TALKS = new Set(['c-board-talk', 'z-arrive-line0', 'z-arrive-line1']);
if (OLD) {
  const off = Object.entries(BASE).filter(([k, c]) => !eq(OLD.R[k]?.cam, c, TALKS.has(k) ? 0.15 : 0.021)).map(([k]) => [k, OLD.R[k]?.cam, BASE[k]]);
  check('?port312=old: the camera at each of the base run\'s frames is where the base build (9ca28660) had it (2 cm; a talk shot 15 cm)', off.length === 0, { off, n: Object.keys(BASE).length });
}
if (NEW && OLD) {
  check('Citadel Spaceport: the gate and Doran\'s talk, the same camera as ?port312=old (2 cm; the talk shot 15 cm)', eq(NEW.R['c-gate'].cam, OLD.R['c-gate'].cam) && eq(NEW.R['c-board-talk'].cam, OLD.R['c-board-talk'].cam, 0.15), { gate: [NEW.R['c-gate'].cam, OLD.R['c-gate'].cam], talk: [NEW.R['c-board-talk'].cam, OLD.R['c-board-talk'].cam] });
  for (const k of STANDS) {
    const n = NEW.R[k], o = OLD.R[k];
    const ok = !!n && n.room === 'zeelich' && n.tilt <= 45 && n.arm >= 5 && n.share != null && n.share <= 0.10 && n.seen === 'on on' && !n.solid && n.hidden.split(' ').slice(0, 2).every((w) => w === '-');
    check(`Zeelich ${k}: tilt ${o?.tilt}° → ${n?.tilt}° (<= 45), arm ${o?.arm} → ${n?.arm} m (>= 5), ship's share ${o?.share} → ${n?.share} (<= 0.10); head and chest in the frame, nobody and no solid in front (${n?.seen}; people's bodies over head, chest, hips: ${n?.hidden})`, ok, { old: o, new: n });
  }
  { const n = NEW.R['z-board'], o = OLD.R['z-board'];
    check(`Zeelich boarding (z-board): ship's share ${o?.share} → ${n?.share} (<= 0.10 and <= old / 2); he is in the frame (${n?.seen}); tilt ${o?.tilt}° → ${n?.tilt}° (reported)`, !!n && n.share != null && n.share <= 0.10 && n.share <= o.share / 2 && !n.seen.includes('OFF'), { old: o, new: n }); }
  for (const k of ['z-arrive-line0', 'z-arrive-line1', 'z-replay-3s']) console.log(`REPORT ${k}: tilt ${OLD.R[k]?.tilt}° → ${NEW.R[k]?.tilt}°, arm ${OLD.R[k]?.arm} → ${NEW.R[k]?.arm} m, ship's share ${OLD.R[k]?.share} → ${NEW.R[k]?.share}, seen ${OLD.R[k]?.seen} → ${NEW.R[k]?.seen}`);
  { const d = (a, b) => (a.list || []).filter((x) => !(b.list || []).includes(x));
    console.log(`REPORT the Zeelich group late in the flow (after the talks and boarding; what the story added at run time included): old ${OLD.geo.meshes} meshes/${OLD.geo.tris} triangles, new ${NEW.geo.meshes}/${NEW.geo.tris}; only old: ${JSON.stringify(d(OLD.geo, NEW.geo))}; only new: ${JSON.stringify(d(NEW.geo, OLD.geo))}`); }
  for (const k of ['walk', 'turn', 'toShip']) { const n = NEW.motion[k], o = OLD.motion[k]; check(`motion, Classic, ${k}: the worst frame ${o.turn}°/${o.step} m before, ${n.turn}°/${n.step} m now (60 fps)`, n.turn <= Math.max(6, o.turn * 1.5 + 1), { old: o, new: n }); }
}
if (FILM) {
  console.log('REPORT arrival film: where he is first seen stepping off, from the pad\'s middle (the drawn hull ~5.0 m):', JSON.stringify({ old: FILM.old?.firstSeen, new: FILM.new?.firstSeen }));
  check('the arrival film (Citadel → Zeelich by the pad\'s menu, films on) plays and ends in play on Zeelich\'s deck', FILM.new?.n > 4 && FILM.new.last?.st === 'play' && FILM.new.last?.room === 'zeelich', FILM.new);
  // (added with the step-off fix: he is first seen at the ship, not out on the open deck. The drawn hull is about 5.0 m
  //  round the pad's middle; samples are 0.25 s apart, so the first one may be up to 0.4 m into his walk)
  check(`the arrival film: he is first seen stepping off at the ship's rim, ${FILM.new?.firstSeen?.toPad} m from the pad's middle (<= 5.6; ?port312=old ${FILM.old?.firstSeen?.toPad} m), and the film ends with him on the landing`, FILM.new?.firstSeen?.toPad != null && FILM.new.firstSeen.toPad <= 5.6 && FILM.new.last?.toPad != null && Math.abs(FILM.new.last.toPad - FILM.old.last.toPad - 4) < 0.6, { new: FILM.new?.firstSeen, old: FILM.old?.firstSeen, lastNew: FILM.new?.last?.toPad, lastOld: FILM.old?.last?.toPad });
}
if (GEO) check('geometry as built (a fresh page per flag): the Zeelich group has the same meshes (each one\'s path and triangles) and triangles as ?port312=old', GEO.new.meshes === GEO.old.meshes && GEO.new.tris === GEO.old.tris && JSON.stringify(GEO.new.list) === JSON.stringify(GEO.old.list), { old: [GEO.old.meshes, GEO.old.tris], new: [GEO.new.meshes, GEO.new.tris] });
if (SAVES) for (const r of SAVES) check(`old save on the old deck at (${r.save}) → Continue: in play on Zeelich, on the floor, airside, out of the ship's collider (${r.dPad} m from the pad's middle, collider ${r.shipR})`, r.state === 'play' && r.room === 'zeelich' && r.onFloor && r.airside && r.dPad > r.shipR + 0.2, r);
done();
