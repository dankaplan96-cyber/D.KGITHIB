// POPIN-240 (the main tester, 30.11: "NPCs sometimes appear out of nowhere very close, while others are visible at a
// much greater drawing distance"; src/game/popin240.js). Walks and teleports Twinsen through the busy places with the
// game's own stepping (game.step, the play camera) and records, after every frame, who the frame's own actor cull
// draws (tests/lib/popinprobe.js: drawcull.js FarCull run as the render runs it) and the first frame each person (and
// enemy) is drawn after it was not: its distance from the camera, why it was not drawn the frame before (the game hid
// it, the cull left it out beyond the fog / outside the view, a scene change), whether it moved meanwhile, where on
// the screen, whether behind cover, whether it faded in.
//   COST (first, the same state in both passes): the frame drawn at three fixed places of Citadel (calls, triangles),
//   the session's programs by key, a fade-in under way, and the fade's pixels: one person drawn at levels 1, 0.5, 0.
//   WALKS (normal stepping, the bot's A* walks — no player): Citadel's town and square and its harbour (chapter 2),
//   Citadel in the evacuation (chapter 8), Zeelich (chapter 3), the Zeelich isles (Knartas, chapter 9), Desert Island
//   (Kesh, chapter 5), Ballastra (chapter 11 of the expanded campaign, by flags): a tour of the people there, a talk and
//   a walk away, out and in again (the repeated travel); the campaign's own saves (tests/fixtures/campaign). inSight's
//   own calls and time are counted per frame there.
//   STAGED (labelled apart, Citadel, chapter 2): S1 the chapter makes someone present, S2 a resident given back to the
//   streets, S3 another resident out of its door — each watched from in view (the camera's distance is reported); S4
//   the residents' "out of sight" for a point in plain view 75-100 m and ~120 m from Twinsen.
// The run is made twice in one browser: `?popin240=old` (as before) and the default, compared. Automated runtime only
// (SwiftShader). REPORT=<file.json> writes every event. ONLY_OLD=1: the old pass only; COST_ONLY=1, STAGED_ONLY=1
// (the cost and the staged cases, no walks); PLACES=citadel-town,citadel-evacuation (only those walks), NO_STAGED=1.
import { launch, open, menu, checker } from './lib/boot.mjs';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
const { check, done } = checker({ info: 'always' });
const { browser, page } = await launch({ width: 960, height: 540 });
const ev = (f, a) => page.evaluate(f, a);
const FIX = fileURLToPath(new URL('./fixtures/campaign/', import.meta.url));
const PROBE = fs.readFileSync(fileURLToPath(new URL('./lib/popinprobe.js', import.meta.url)), 'utf8');
const POP_NEAR = +process.env.POP_NEAR || 40;
const WAYS = +process.env.WAYS || 6;
const COST_ONLY = !!process.env.COST_ONLY, STAGED_ONLY = !!process.env.STAGED_ONLY, WALKS = !COST_ONLY && !STAGED_ONLY;
const saveOf = (name) => { const j = JSON.parse(fs.readFileSync(path.join(FIX, name + '.save.json'), 'utf8')); for (const o of j.origins || []) for (const s of o.localStorage) if (s.name === 'lba3_save_v1') return s.value; throw new Error('no save in ' + name); };

// (chapter 10 played to its end in the expanded campaign, as tests/exp-ballastra.mjs UP_TO_LEVER, on base-12's chapter 9)
const TO_BALLASTRA = { c9_heard: true, c9_plans: true, c9_vote: true, cn_v: 1, cn_closed: true, cn_kell: true, cn_log: true, cn_stop: true, cn_isoGot: true, cn_isoA: true, cn_isoB: true, cn_iso: true, cn_lane: true,
  og_started: true, og_home: true, og_arrived: true, og_room: true, og_bleed: 3, og_steady: true, og_thanks: true,
  th_zoeGo: true, th_met: true, th_reg: true, th_cA: true, th_cC: true, th_cB: 2, th_b7: true, th_zoeDone: true, th_fitted: true, th_band: 3, th_set: true, th_push: true };
const PLACES = [
  { area: 'citadel-town', save: 'base-03', go: 'citadel' },
  { area: 'citadel-harbour', save: 'base-03', go: 'harbour' },
  { area: 'citadel-evacuation', save: 'base-11-town', go: 'citadel' },
  { area: 'zeelich', save: 'base-05', go: 'zeelich' },
  { area: 'zeelich-isles', save: 'base-12', go: 'isles' },
  { area: 'desert-kesh', save: 'base-07', go: 'desert' },
  { area: 'ballastra', save: 'base-12', go: 'ballastra', flags: TO_BALLASTRA },
];

async function pass(mode) {
  // (each pass boots with no saves: the first pass's last save would have the second build its areas at startup and
  //  compile their programs there — a control-room screen's — which the first did not)
  if (/^http/.test(page.url())) await page.evaluate(() => { try { localStorage.clear(); sessionStorage.clear(); } catch { /* */ } });
  await open(page, '?nocine' + (mode === 'old' ? '&popin240=old' : ''));
  await menu(page, 'new');
  await ev(PROBE); await page.waitForFunction(() => window.POP?.ready);
  const cost = await costAt();
  console.log('  ' + mode + ' cost ' + JSON.stringify({ ...cost, programKeys: cost.programKeys.length }));
  const out = [];
  if (WALKS) for (const P0 of PLACES.filter((p) => !process.env.PLACES || process.env.PLACES.split(',').includes(p.area))) {
    const r = await ev(async ([pl, save, ways]) => {
      const G = game, PS = window.__popin240; POP.on = false;
      localStorage.setItem('lba3_save_v1', save); G.startContinue(); P.settle();
      const f = G.flags;
      // where each place is entered from (a scene change: its arrivals are behind the fade)
      const enter = async () => {
        if (pl.go === 'citadel') G.exitRoom({ x: -42, z: 8, a: 0 }, true, true);
        else if (pl.go === 'harbour') G.exitRoom({ x: -70, z: -2, a: Math.PI / 2 }, true, true);
        else if (pl.go === 'zeelich') G.enterRoom('zeelich', G.rooms.zeelich.dock, true);
        else if (pl.go === 'isles') G.enterRoom('isle_knartas', null, true);
        else if (pl.go === 'desert') G.enterRoom('desert', null, true);
        else if (pl.go === 'ballastra') {
          if (f.chapterKey !== 'ballastra') {
            const B = await import('/src/game/story/ballastra.js');
            Object.assign(f, pl.flags, { exp: 1, chapterKey: 'ballastra', bl_arrived: true }); delete f.exp_base;
            f.chapter = G.story.chapters.findIndex((c) => c.key === 'ballastra');
            await B.readyCast(); G.addActors(); G.story.applyFlags(); P.settle();
          }
          G.enterRoom('ballastra', G.rooms.ballastra.harbor?.spawns?.pad || null, true);
        }
        P.settle(); G.step(0.3); P.settle();
      };
      await enter();
      POP.on = true; POP.area(pl.area);
      const f0 = POP.frames; PS.measure = true; PS.calls = 0; PS.sights = 0; PS.ms = 0;
      const h = G.hero, area = () => G.room?.id ?? 'citadel', here = area();
      // the people of this place, nearest first (a tour): walk to 6 m short of each
      const tour = () => {
        const L = G.npcs.filter((n) => n.present && Math.hypot(n.pos.x - h.pos.x, n.pos.z - h.pos.z) < 140 && Math.abs(n.pos.y - h.pos.y) < 12);
        const out = [], at = { x: h.pos.x, z: h.pos.z };
        while (L.length && out.length < ways) { L.sort((a, b) => Math.hypot(a.pos.x - at.x, a.pos.z - at.z) - Math.hypot(b.pos.x - at.x, b.pos.z - at.z)); const n = L.splice(Math.min(L.length - 1, out.length % 2 ? 2 : 0), 1)[0]; out.push(n); at.x = n.pos.x; at.z = n.pos.z; }
        return out;
      };
      const walked = [];
      for (let visit = 0; visit < 2; visit++) {
        for (const n of tour()) {
          if (area() !== here) break;
          const a = Math.atan2(h.pos.x - n.pos.x, h.pos.z - n.pos.z), tx = n.pos.x + Math.sin(a) * 6, tz = n.pos.z + Math.cos(a) * 6;
          const g = P.go(tx, tz, { tol: 2.5, maxT: 25, run: true, fight: false });
          walked.push([n.def.id, g.r]);
          P.settle(); G.step(1.0);
        }
        // a talk with whoever stands nearest, then a walk away (a shop it opens is closed again)
        const near = G.npcs.filter((n) => n.present && n.ambient && Math.hypot(n.pos.x - h.pos.x, n.pos.z - h.pos.z) < 12)[0];
        if (near && area() === here) { try { P.talk(near.def.id, { run: true, maxT: 20 }); } catch (e) { /* */ } P.settle(); for (let i = 0; i < 4 && G.state === 'shop'; i++) { P.tap('Escape', 0.2); P.settle(); } const a = h.angle + Math.PI; P.go(h.pos.x + Math.sin(a) * 15, h.pos.z + Math.cos(a) * 15, { tol: 3, maxT: 12, run: true, fight: false }); P.settle(); }
        // the repeated travel: out and in again (the arrival is behind the scene change)
        if (visit === 0) { POP.on = false; if (here !== 'citadel') G.exitRoom({ x: -42, z: 8, a: 0 }, true, true); else G.enterRoom('house', null, true); P.settle(); await enter(); POP.on = true; POP.area(pl.area); }
      }
      const fr = Math.max(1, POP.frames - f0), sight = { perFrame: +(PS.calls / fr).toFixed(2), linesPerFrame: +(PS.sights / fr).toFixed(2), msPerFrame: +(PS.ms / fr).toFixed(4), maxCallsTotal: PS.calls };
      PS.measure = false;
      return { area: pl.area, room: here, state: G.state, chapter: f.chapterKey, people: G.npcs.filter((n) => n.present && Math.hypot(n.pos.x - h.pos.x, n.pos.z - h.pos.z) < 140).length, walked: walked.length, frames: fr, sight, err: POP.err || null };
    }, [P0, saveOf(P0.save), WAYS]);
    console.log('  ' + mode + ' ' + JSON.stringify(r));
    out.push(r);
  }
  const staged = COST_ONLY || process.env.NO_STAGED ? null : await stagedCases();
  if (staged) console.log('  ' + mode + ' staged ' + JSON.stringify(staged));
  const res = await ev(() => ({ events: POP.events, late: POP.late, frames: POP.frames, drawnSum: POP.drawnSum, fades: window.__popin240?.fades ?? null, deferred: window.__popin240?.deferred ?? null, err: POP.err || null }));
  return { places: out, staged, cost, ...res };
}

// STAGED, on Citadel in chapter 2 (base-03): Twinsen put where the play camera sees the spot (in its view, nothing
// between) at about the distance asked
async function stagedCases() {
  return ev(async (save) => {
    const G = game, h = G.hero, PM = await import('/src/game/popin240.js');
    POP.on = false; localStorage.setItem('lba3_save_v1', save); G.startContinue(); P.settle();
    G.exitRoom({ x: -42, z: 8, a: 0 }, true, true); P.settle(); G.step(0.5);
    POP.on = true; POP.area('staged');
    const view = (spot, Ds) => {
      const sy = G.physics.groundAt(spot.x, spot.z);
      for (const D of Ds) for (let k = 0; k < 32; k++) {
        const a = k * Math.PI / 16, x = spot.x + Math.sin(a) * D, z = spot.z + Math.cos(a) * D, y = G.physics.groundAt(x, z);
        if (!Number.isFinite(y) || y < 0.3 || G.physics.blockedAt?.(x, z, y, 0.45) || !G.physics.lineOfSight(x, y + 1.6, z, spot.x, sy + 1.2, spot.z)) continue;
        h.pos.set(x, y, z); h.angle = Math.atan2(spot.x - x, spot.z - z); h.onGround = true; h.vy = 0; h.sync();
        if (G.camRig.lba) G.camRig.lba.init = false;
        G.step(1.2);
        if (PM.inSight(G, spot.x, sy, spot.z, 0.5)) return { hero: D, cam: +G.camera.position.distanceTo({ x: spot.x, y: sy + 0.9, z: spot.z }).toFixed(1) };
      }
      return null;
    };
    const evOf = (n, tag) => POP.events.filter((e) => e.id === n.def.id && e.staged === tag).map((e) => ({ d: e.d, faded: e.faded, covered: e.covered, why: e.why }));
    const out = {};
    const NEAR = [8], MID = [30, 26, 34], FAR = [80, 75, 85, 90, 95, 100];
    // S1: a story person on Citadel's streets, made present again by the chapter's cast (refreshCast)
    const s1 = G.npcs.find((n) => !n.ambient && n.present && n.placed && Math.abs(n.pos.x) < 300 && !n.controlled && !n.track && !G.room && n.rig.mesh?.material?.fade240);
    for (const [tag, Ds] of [['S1@8', NEAR], ['S1@30', MID], ['S1@80', FAR]]) {
      if (!s1) { out[tag] = 'nobody'; continue; }
      const p = { x: s1.placed.x, z: s1.placed.z }, v = view(p, Ds); if (!v) { out[tag] = 'no view'; continue; }
      s1.setPresent(false); G.step(0.3);
      POP.staged = tag; G.story.refreshCast(); G.step(1.0); POP.staged = null;
      out[tag] = { who: s1.def.id, view: v, present: s1.present, at: +Math.hypot(s1.pos.x - p.x, s1.pos.z - p.z).toFixed(1), events: evOf(s1, tag) };
    }
    // S2: a resident given back to the streets (citizens.js: away → its round)
    const s2 = G.walkers.res.find((r) => r.present && r.stops.length > 2 && Math.abs(r.pos.x) < 300 && !r.def.indoor && !r.def.story && r.rig.mesh?.material?.fade240);
    for (const [tag, Ds] of [['S2@8', NEAR], ['S2@30', MID], ['S2@80', FAR]]) {
      if (!s2) { out[tag] = 'nobody'; continue; }
      const st = s2.stops[s2.ri], v = view(st, Ds); if (!v) { out[tag] = 'no view'; continue; }
      s2.away = 'story'; s2.setPresent(false); G.step(0.3);
      POP.staged = tag; G.story.refreshCast(); G.step(1.0); POP.staged = null;
      out[tag] = { who: s2.def.id, view: v, present: s2.present, fromStop: +Math.hypot(s2.pos.x - st.x, s2.pos.z - st.z).toFixed(1), events: evOf(s2, tag) };
    }
    // S3: another resident out of its door (walkers.js insideTick)
    const s3 = G.walkers.res.find((r) => r !== s2 && r.present && Math.abs(r.pos.x) < 300 && !r.def.indoor && !r.def.story && r.stops.some((q) => q.door) && r.rig.mesh?.material?.fade240);
    if (s3) {
      const i = s3.stops.findIndex((q) => q.door), q = s3.stops[i], v = view(q, [10, 8, 12]);
      if (v) {
        s3.ri = i; s3.st = 'inside'; s3.inside = true; s3.insideT = 0.5; s3.setPresent(false); G.step(0.3);
        POP.staged = 'S3'; G.step(2.0); POP.staged = null;
        out.S3 = { who: s3.def.id, view: v, present: s3.present, events: evOf(s3, 'S3') };
      } else out.S3 = 'no view';
    } else out.S3 = 'nobody';
    // S4: walkers.js unseen for a point in plain view 75-100 m and ~120 m from Twinsen (the well, then the quay's corner)
    out.S4 = [];
    for (const spot of [{ x: -42, z: -4 }, { x: -70, z: -6 }]) for (const Ds of [FAR, [120, 115, 125]]) {
      const v = view(spot, Ds);
      if (!v) { out.S4.push([Ds[0], 'no view']); continue; }
      G.walkers.prep(); out.S4.push([v.hero, v.cam, G.walkers.unseen(spot.x, spot.z, G.physics.groundAt(spot.x, spot.z))]);
    }
    out.bodies = { poly: G.npcs.filter((n) => n.rig.mesh?.material?.fade240).length, other: G.npcs.filter((n) => !n.rig.mesh?.material?.fade240).map((n) => n.def.id).slice(0, 30) };
    return out;
  }, saveOf('base-03'));
}

// the cost, first in each pass (the same state in both: a new game, chapter 2's save, Citadel): one frame drawn at three
// fixed places (its calls and triangles: info reset before it), the session's programs by key; a fade-in under way and
// after it (S1's way: the nearest story person in view made present again, drawn 0.1 s and 0.6 s later); and the fade's
// pixels: that person drawn at levels 1, 1, 0.5 and 0 with nothing else changed, the pixels in its screen box compared
async function costAt() {
  return ev(async (save) => {
    const G = game, R = G.renderer.renderer, spots = [], PM = await import('/src/game/popin240.js');
    POP.on = false; localStorage.setItem('lba3_save_v1', save); G.startContinue(); P.settle();
    const draw = () => { G.renderer.render(); R.info.reset(); G.renderer.render(); return { calls: R.info.render.calls, tris: R.info.render.triangles, programs: R.info.programs?.length ?? null }; };
    const was = R.info.autoReset; R.info.autoReset = false;
    for (const at of [{ x: -42, z: 8, a: 0 }, { x: -70, z: -2, a: Math.PI / 2 }, { x: -30, z: 30, a: Math.PI }]) {
      G.exitRoom(at, true, true); P.settle(); G.step(1.0);
      spots.push({ at: [at.x, at.z], ...draw() });
    }
    G.exitRoom({ x: -42, z: 8, a: Math.PI }, true, true); P.settle(); G.step(1.0);
    const h = G.hero, n = G.npcs.filter((q) => !q.ambient && q.present && q.placed && !G.room && Math.abs(q.pos.x) < 300 && PM.inSight(G, q.pos.x, q.pos.y, q.pos.z)).sort((a, b) => a.distTo(h) - b.distTo(h))[0];
    let fade = null, pixels = null;
    if (n) {
      const before = draw();
      n.setPresent(false); G.step(0.3); G.story.refreshCast(); G.step(0.1);
      const mid = { ...draw(), level: +PM.fadeOf(n).toFixed(2) };
      G.step(0.5);
      fade = { who: n.def.id, d: +n.distTo(h).toFixed(1), before, mid, after: { ...draw(), level: PM.fadeOf(n) } };
      // the pixels (the frame read back right after it is drawn): the person's box on the screen
      const gl = R.getContext(), W = gl.drawingBufferWidth, H = gl.drawingBufferHeight, cam = G.camera, v = new cam.position.constructor();
      const xs = [], ys = [];
      for (const [dx, dy] of [[-0.6, 0], [0.6, 0], [-0.6, 1.9], [0.6, 1.9], [0, 0], [0, 1.9]]) { v.set(n.pos.x + dx * Math.cos(cam.rotation.y), n.pos.y + dy, n.pos.z - dx * Math.sin(cam.rotation.y)).project(cam); xs.push((v.x + 1) / 2 * W); ys.push((1 - (v.y + 1) / 2) * H); }
      const x0 = Math.max(0, Math.floor(Math.min(...xs)) - 4), x1 = Math.min(W, Math.ceil(Math.max(...xs)) + 4), y0 = Math.max(0, Math.floor(Math.min(...ys)) - 4), y1 = Math.min(H, Math.ceil(Math.max(...ys)) + 4), w = x1 - x0, hh = y1 - y0;
      const U = n.rig.mesh.material.fade240;
      const grab = (lv) => { if (U) U.value = lv; G.renderer.render(); const px = new Uint8Array(Math.max(1, w * hh * 4)); if (w > 0 && hh > 0) gl.readPixels(x0, H - y1, w, hh, gl.RGBA, gl.UNSIGNED_BYTE, px); return px; };
      const diff = (a, b) => { let c = 0; for (let i = 0; i < a.length; i += 4) if (Math.abs(a[i] - b[i]) + Math.abs(a[i + 1] - b[i + 1]) + Math.abs(a[i + 2] - b[i + 2]) > 24) c++; return c; };
      const A = grab(1), A2 = grab(1), B = grab(0.5), C = grab(0); grab(1);
      pixels = { who: n.def.id, box: [x0, y0, w, hh], noise: diff(A, A2), half: diff(A, B), none: diff(A, C), of: w * hh, uniform: !!U };
    }
    R.info.autoReset = was;
    const hs = (t) => { let x = 0; for (let i = 0; i < t.length; i++) x = (x * 31 + t.charCodeAt(i)) >>> 0; return x.toString(36); };
    // (each program: its kind, :lba for the people's material, a hash of its key and the key's start; who uses it)
    const users = new Map();
    const chain = (o) => { const L = []; for (let x = o, i = 0; x && i < 6; x = x.parent, i++) L.push(x.name || x.type); return L.join('<'); };
    G.scene.traverse((o) => { const ms = o.material ? (Array.isArray(o.material) ? o.material : [o.material]) : []; for (const m of ms) { const p = R.properties.get(m)?.currentProgram; if (p && !users.has(p)) users.set(p, chain(o) + ' @' + [o.getWorldPosition(new o.position.constructor())].map((v) => [v.x, v.y, v.z].map((a) => Math.round(a)).join(','))[0] + ' ' + m.type + (m.name ? ' "' + m.name + '"' : '') + (m.map ? ' map' : '') + (m.normalMap ? ' normalMap' : '') + (m.emissiveMap ? ' emissiveMap' : '') + (m.roughnessMap ? ' roughnessMap' : '') + (m.aoMap ? ' aoMap' : '') + (o.visible ? '' : ' (hidden)')); } });
    const programKeys = (R.info.programs || []).map((q) => q.name + (String(q.cacheKey).includes('lba-ramp') ? ':lba' : '') + ':' + hs(String(q.cacheKey)));
    const programWho = Object.fromEntries((R.info.programs || []).map((q) => [q.name + (String(q.cacheKey).includes('lba-ramp') ? ':lba' : '') + ':' + hs(String(q.cacheKey)), (users.get(q) || '(none in the scene now)') + ' | ' + String(q.cacheKey).slice(0, 160)]));
    return { spots, fade, pixels, programKeys, programWho };
  }, saveOf('base-03'));
}

const walkEv = (R) => R.events.filter((e) => !e.staged && e.area !== 'staged');
const near = (E) => E.filter((e) => e.why === 'game' && !e.covered && e.d < POP_NEAR && !e.faded);
const old = await pass('old');
const neu = process.env.ONLY_OLD ? null : await pass('new');
for (const [name, R] of [['old', old], ['new', neu]]) {
  if (!R || !WALKS) continue;
  const W = walkEv(R), N = near(W);
  console.log(`${name}: walks: ${W.length} appearances in ${R.frames} frames; shown by the game in plain view within ${POP_NEAR} m without a fade: ${N.length}${R.err ? '; probe error ' + R.err : ''}`);
  const by = {}; for (const e of W) { const k = e.area + ' ' + e.why; by[k] = (by[k] || 0) + 1; } console.log('  by place and why: ' + JSON.stringify(by));
  const bins = {}; for (const e of W.filter((x) => x.why === 'game')) { const k = e.area + (e.covered ? ' covered' : ' open') + (e.faded ? ' faded' : '') + ' ' + (e.d < 15 ? '<15' : e.d < 40 ? '15-40' : e.d < 100 ? '40-100' : '100+'); bins[k] = (bins[k] || 0) + 1; }
  console.log('  shown by the game, by place, cover and distance: ' + JSON.stringify(bins));
  for (const e of N.slice(0, 30)) console.log(`  NEAR ${e.area} ${e.id}${e.ambient ? ' (resident)' : ''} ${e.d} m from the camera (${e.dHero} m from him) ${e.how}`);
  const moved = W.filter((e) => e.why !== 'game' && e.why !== 'scene' && e.moved > 1.5 && !e.cut);
  for (const j of moved.slice(0, 20)) console.log(`  MOVED ${j.area} ${j.id} ${j.moved} m while left out (${j.why}), drawn at ${j.d} m, ndc ${j.ndc}`);
  const mid = W.filter((e) => e.why === 'frustum' && !e.cut && Math.abs(e.ndc[0]) < 0.75 && Math.abs(e.ndc[1]) < 0.75 && e.d < POP_NEAR);
  for (const j of mid.slice(0, 20)) console.log(`  MIDSCREEN ${j.area} ${j.id} at ${j.d} m, ndc ${j.ndc} (left out as outside the view the frame before)`);
  const far = {}; for (const e of W.filter((x) => x.why === 'far')) { const a = (far[e.area] ||= [1e9, 0]); a[0] = Math.min(a[0], e.d); a[1] = Math.max(a[1], e.d); }
  console.log('  first drawn at the fog / far edge, m (min, max): ' + JSON.stringify(far));
  console.log(`  late (a joint in view while left out as outside it): ${R.late.length} frames, ${new Set(R.late.map((l) => l.id)).size} people; people drawn per frame: ${(R.drawnSum / Math.max(1, R.frames)).toFixed(2)}; fades: ${R.fades}, resident stops moved out of sight: ${R.deferred}`);
  console.log('  inSight per frame by place: ' + JSON.stringify(Object.fromEntries(R.places.map((p) => [p.area, p.sight]))));
}
if (process.env.REPORT) fs.writeFileSync(process.env.REPORT, JSON.stringify({ old, new: neu }, null, 1));
if (neu && WALKS) {
  check(`walks: with the default nobody is shown by the game within ${POP_NEAR} m of the camera in plain view without a fade (before: ${near(walkEv(old)).length})`, near(walkEv(neu)).length === 0, near(walkEv(neu)).slice(0, 12));
  // (printed, not judged: the walks differ between the passes by who walks where; the fixed places below are the cost's measure)
  console.log('people drawn per frame on the walks: before ' + (old.drawnSum / old.frames).toFixed(2) + ', default ' + (neu.drawnSum / neu.frames).toFixed(2));
}
if (neu && !COST_ONLY && neu.staged) {
  const S = neu.staged, cases = Object.entries(S).filter(([k]) => /^S[123]/.test(k));
  const st = (R) => R.events.filter((e) => e.staged);
  const bad = (R) => st(R).filter((e) => e.why === 'game' && !e.covered && !e.faded && e.d < 100);
  check(`staged: every appearance the game makes in plain view within 100 m of the camera fades in (before: ${bad(old).length} popped)`, bad(neu).length === 0, bad(neu));
  check('staged: each case watched has its appearance recorded (in sight: faded; else out of sight)', cases.every(([, v]) => typeof v === 'string' || v.events.length >= 1 || (v.fromStop > 2)), cases.map(([k, v]) => [k, typeof v === 'string' ? v : v.events.length]));
  check('staged: S1 (the chapter makes someone present) still puts them on their place', cases.filter(([k]) => k.startsWith('S1')).every(([, v]) => typeof v === 'string' || (v.present && v.at < 0.5)), cases.filter(([k]) => k.startsWith('S1')));
  check('staged: S2 (a resident given back) is on the streets again, S3 (a door) out of its house', cases.filter(([k]) => /^S[23]/.test(k)).every(([, v]) => typeof v === 'string' || v.present), cases.filter(([k]) => /^S[23]/.test(k)));
  check('staged: S4 a point in plain view 75-125 m from Twinsen (short of the fog\'s edge) is not "unseen" for the residents (before: it was)', S.S4.some((r) => typeof r[1] !== 'string') && S.S4.every((r) => typeof r[1] === 'string' || r[2] === false || r[1] > 140), { old: old.staged.S4, new: S.S4 });
}
if (neu) {
  const pk = (R) => R.cost.programKeys, onlyNew = pk(neu).filter((k) => !pk(old).includes(k)), onlyOld = pk(old).filter((k) => !pk(neu).includes(k));
  const lba = (R) => pk(R).filter((k) => /:lba:/.test(k)).length;
  console.log(`programs: before ${pk(old).length} (${lba(old)} of the people's material), default ${pk(neu).length} (${lba(neu)})`);
  for (const k of onlyNew) console.log('  only in the default: ' + k + ' ' + neu.cost.programWho[k]);
  for (const k of onlyOld) console.log('  only before: ' + k + ' ' + old.cost.programWho[k]);
  check('cost: no more draw calls in the frame at the three fixed places of Citadel (+2: the people walking in and out of view); no program of the people\'s material added', neu.cost.spots.every((c, i) => c.calls <= old.cost.spots[i].calls + 2) && lba(neu) === lba(old) && !onlyNew.some((k) => /:lba:/.test(k)), { old: old.cost.spots, new: neu.cost.spots, onlyNew });
  const F = neu.cost.fade;
  check('cost: a fade-in under way draws no more calls than the frame after it, and adds no program; it ends at full strength', !!F && F.mid.calls <= F.after.calls && F.mid.programs === F.after.programs && F.after.level === 1 && F.mid.level < 1, { old: old.cost.fade, new: F });
  const X = neu.cost.pixels;
  check('the fade\'s pixels: the person at level 0 is gone from its box, at 0.5 about half of it, at 1 as drawn (the old pass: no change at any level)', !!X && X.none > 4 * Math.max(4, X.noise) && X.half > 2 * Math.max(4, X.noise) && X.half < X.none && old.cost.pixels.none <= Math.max(4, 2 * old.cost.pixels.noise), { new: X, old: old.cost.pixels });
}
await browser.close();
done();
