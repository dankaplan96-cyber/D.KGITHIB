// GAR-613 (the user, 7.12: Garrick, a long-snouted Quetch, "this is weird": at the lane's drinking fountain his snout went
// into the basin and his hand through its rim, a bucket held up at his chest; at the square's flower bed his face was
// buried in the tulips). The guard:
//   A. Garrick forced to his stops (walkers.js Resident: ri set to the stop, put at its slot, arrived there, the game stepped
//      ~4 s with the hero by): gar_tap (the fountain, the dry town), gar_tend (the bed), gar_draw (the well, the water back).
//      Each frame from the arrival: no head point (snout, hat, every vertex weighted to the head) past a drawn surface
//      (tests/lib/headclip.js) by more than CLIP m. At the end: the work pose is playing and not stood down, the working
//      hand on the thing (tests/lib/contact.js, within 5 cm), the prop in hand is the stop's (the tap: the watering can,
//      hanging: its base under its grip, the can's rose under the spout's height; the well: the bucket; the bed: the
//      trowel). gar_tap and gar_tend also at 1/60 and 1/120 s steps.
//   B. The sweep (as tests/no-air.mjs: every person the game places in the chapter states, at every stop of a hand action,
//      posed on its own rig where the game has it work, the slot or the stepped place): the deepest head point past a
//      drawn surface over the pose (from its start), the hands' gap, stood down or not. Every model's head reach is listed
//      (how far forward of the head bone the head goes: a long snout's 0.5+ m, a human face's 0.15).
//      Check: no case's head past a surface by more than CLIP m once the pose is in, unless ?gar613=old has it as deep
//      (BASE: a ?gar613=old SWEEP_OUT; default tests/gar613-known.json, ?gar613=old's states 0 and 2, 7.12) or the layer
//      did not move that head; none deeper on the way in; nothing stood down that old has working.
// Env: OLD=1 runs with ?gar613=old (the old behaviour: the checks report what was); HEAD613B=old: ?head613b=old; HEADSPREAD=old: ?headspread=old; QS=&molearm=old: any other switch; GAR=0 skips A; SWEEP=0 skips B; STATES=0,1 (no-air's
// state indices; default 0,2: the dry town and the water back, Citadel); AREAS=… (areas built; default none beyond
// Citadel: ALL=1 builds every area, as no-air); ONLY=<regexp on state/scene/who>; SHOTS=dir: close-ups of Garrick
// (and SWEEP_SHOTS=<regexp on who@stop>: of those sweep cases); PROBE=who:stop[:state]: any resident, as Garrick.
// SERVE=1 / GAME_URL as the other suites. One browser at a time. Evidence: automated runtime only (SwiftShader).
import { launch, open, menu, checker } from './lib/boot.mjs';
import { fileURLToPath } from 'node:url';
import fs from 'node:fs';
import path from 'node:path';
const { check, done } = checker({ info: 'always' });
const OLD = !!process.env.OLD, Q = (OLD ? '&gar613=old' : '') + (process.env.HEAD613 === 'old' ? '&head613=old' : '')
  + (process.env.HEAD613B === 'old' ? '&head613b=old' : '') + (process.env.HEADSPREAD === 'old' ? '&headspread=old' : '') + (process.env.QS || '');   // (HEADSPREAD=old: ?headspread=old, HEAD-SPREAD's stops off)   // (HEAD613=old: ?head613=old, the stops as GAR-613 left them; HEAD613B=old: ?head613b=old, the props as HEAD-613 part 1 left them)
const CLIP = +(process.env.CLIP || 0.02);
const SHOTS = process.env.SHOTS; if (SHOTS) fs.mkdirSync(SHOTS, { recursive: true });
const measure = (name, info) => console.log('MEASURE ' + name, JSON.stringify(info));
let browser, page;
// (a close-up without the HUD: everything over the canvas hidden for the shot)
const shoot = async (file) => {
  await page.evaluate(() => { for (const e of document.body.querySelectorAll('*')) if (e.tagName !== 'CANVAS' && !e.querySelector('canvas') && getComputedStyle(e).visibility !== 'hidden') { e.dataset.h613 = '1'; e.style.visibility = 'hidden'; } });
  await page.screenshot({ path: file, type: file.endsWith('.jpg') ? 'jpeg' : 'png', ...(file.endsWith('.jpg') ? { quality: 85 } : {}) });
  await page.evaluate(() => { for (const e of document.body.querySelectorAll('[data-h613]')) { e.style.visibility = ''; delete e.dataset.h613; } });
};
const ev = (f, a) => page.evaluate(f, a);
const lib = (f) => fileURLToPath(new URL('./lib/' + f, import.meta.url));

async function boot(areas) {
  if (browser) await browser.close();
  ({ browser, page } = await launch({ width: 960, height: 540 }));
  page.setDefaultTimeout(1800000);
  await open(page, '?nocine' + Q); await menu(page, 'new');
  await page.addScriptTag({ path: lib('contact.js') });
  await page.addScriptTag({ path: lib('headclip.js') });
  return ev(async ([areas, DBG]) => {
    const G = game; P.settle();
    window.WH = await import('./src/game/workhands.js'); window.RL = await import('./src/game/roomlife.js'); window.M613 = await import('./src/game/props613.js');
    await M613.load613(134);   // (the hands' kit, as the first work pose in play fetches it)
    window.BASE = JSON.parse(JSON.stringify(G.flags)); window.DBG613 = DBG;
    if (areas === 'all') G.regions.ensureAll('test'); else for (const a of areas || []) G.regions.ensure(a, 'test');
    G.story.applyFlags(); G.step(0.2);
    window.setChapter = (key, extra = {}) => {
      const f = G.flags; P.settle();
      for (const k of Object.keys(f)) delete f[k];
      Object.assign(f, JSON.parse(JSON.stringify(BASE)), { prologueDone: key !== 'well', intro: true, chapterKey: key, c1_water: key !== 'project', c1_done: true }, extra);
      f.chapter = G.story.chapters.findIndex((c) => c.key === key); G.hero.hasBall = true;
      G.story.applyFlags(); G.step(0.2);
    };
    return { npcs: G.npcs.length, gar613: WH.GAR613 ?? null };
  }, [areas, !!process.env.DBG]);
}

// ---------------------------------------------------------------- A. Garrick
// at stop `id`: the stop's state set, Garrick put on it (his round's own way in), stepped `secs` at `dt`; the head checked
// every frame (the triangles gathered again whenever he has moved), the end state returned
const garrick = (id, state, dt, shot, who = 'garrick', talk = false) => ev(async ({ id, state, dt, shot, who, talk }) => {
  const G = game; setChapter(...state);
  if (G.room) { G.exitRoom({ x: -42, z: 20, a: 0 }, true, true); G.step(0.3); P.settle(); }
  G.renderer.render();   // (a drawn frame: the draw batches follow what the state shows and hides — engine/drawbatch.js, at the draw)
  const W = G.walkers; W.force = 0;
  const r = G.npcs.find((n) => n.def.id === who);
  const i = r.stops.findIndex((s) => s.id === id), s = r.stops[i];
  // (one idle frame between two forced stops: a prop is chosen when its pose starts)
  r.rig.play('idle'); r.rig.update(1 / 30, 0);
  r.ri = i; r.pos.set(s.x, G.physics.groundAt(s.x, s.z, r.groundHint(s.x, s.z)), s.z); r.angle = r.targetAngle = s.a; r.sync(); r.arrived(s, true);
  const h = G.hero, ha = s.a + 2.2, hx = s.x + Math.sin(ha) * 4, hz = s.z + Math.cos(ha) * 4;
  // (the hero by, the camera after him, one frame drawn: who is in view is known from the drawn frame — drawcull.js —
  //  and a person out of it is posed coarsely, without the hands' layer)
  h.pos.set(hx, G.physics.groundAt(hx, hz), hz); h.angle = Math.atan2(s.x - hx, s.z - hz); h.onGround = true; h.vy = 0; if (G.camRig.lba) G.camRig.lba.init = false;
  G.step(dt); G.renderer.render();
  const out = { id, stage: W.stage, stop: [+s.x.toFixed(2), +s.z.toFixed(2)], clip: { d: 0, at: null, n: 0 }, frames: 0, coll: 0 };
  let T = null, at = null;
  const N = Math.round(4 / dt);
  for (let k = 0; k < N; k++) {
    h.pos.set(hx, G.physics.groundAt(hx, hz), hz); h.angle = Math.atan2(s.x - hx, s.z - hz); h.onGround = true; h.vy = 0;
    r.tmr = 999; G.step(dt); if (G.state !== 'play') P.settle();
    if (k % Math.round(0.5 / dt) === 0) G.renderer.render(); else G.scene.updateMatrixWorld();
    out.lod = Math.max(out.lod || 0, r.rig.lodN | 0);
    if (!T || Math.hypot(r.pos.x - at.x, r.pos.z - at.z) > 0.05) { T = HC.tris(r, 1.8); at = { x: r.pos.x, z: r.pos.z }; }
    const c = HC.clip(r, T); out.frames++;
    if (window.DBG613 && k % 1 === 0 && k * dt < 1.2) (out.tr ||= []).push(`${(k * dt).toFixed(2)} ${r.rig.anim}${r.rig.standFor ? '!' : ''} aT${(r.rig.actionT || 0).toFixed(2)} ${r.st} wk${r.wk === undefined ? 'U' : r.wk ? (r.wk.go ? 'go' : r.wk.back ? 'bk' : 'in' + (r.wk.in || 0).toFixed(2)) : 'N'}${r.wkTry ? 'T' : ''} ${r.pos.x.toFixed(2)},${r.pos.z.toFixed(2)} ${r._wh?.why || ''} p${r._wh?.P ? r._wh.P.lean + '/' + r._wh.P.lift + '/' + (r._wh.P.past || 0).toFixed(2) : '-'} w${(r._wh?.w || 0).toFixed(2)} u${(r._hg?.u || 0).toFixed(2)}/${(r._hg?.aim || 0).toFixed(2)} c${(c.d * 100).toFixed(0)}`);
    const tb = Math.floor(k * dt * 4); (out.tl ||= []); out.tl[tb] = Math.max(out.tl[tb] || 0, +(c.d * 100).toFixed(0)); (out.an ||= []); out.an[tb] = r.rig.anim[0] + (r.rig.standFor ? '!' : '');
    if (c.d > out.clip.d) out.clip = { d: c.d, at: k, n: c.n, anim: r.rig.anim, t: +(k * dt).toFixed(2) };
    out.coll = Math.max(out.coll, HC.inCollider(r));
    // (the working hand over the last second, four looks: a trowel's dig lifts it off the soil and puts it back)
    if (k >= N - Math.round(1 / dt) && (N - 1 - k) % Math.round(0.25 / dt) === 0) { (out.gR ||= []).push(CT.handGap(r, 'R', CT.roots(), 0.8).d ?? 0.8); if (r.rig.anim === 'kneelWork') (out.gL ||= []).push(CT.handGap(r, 'L', CT.roots(), 0.8).d ?? 0.8); }
  }
  const med = (L) => L && +[...L].sort((a, b) => a - b)[Math.floor((L.length - 1) / 2)].toFixed(4);
  const rig = r.rig;
  out.pos = [+r.pos.x.toFixed(2), +r.pos.z.toFixed(2)]; out.stepped = r.wk ? +(r.wk.in || 0).toFixed(2) : 0; out.log = r.log.slice(-4); out.anim = rig.anim; out.standFor = rig.standFor || null; out.lean = r._wh?.P?.lean ?? null; out.lift = r._wh?.P?.lift ?? null;
  out.reach = HC.reach(rig);
  out.perf = { lift: { ...WH.liftStats }, probe: { ...WH.probeStats } };
  out.hand = { ...CT.handGap(r, 'R', CT.roots(), 0.8), d: med(out.gR) };
  if (rig.anim === 'kneelWork') out.handL = { ...CT.handGap(r, 'L', CT.roots(), 0.8), d: med(out.gL) };
  const m = r._h613?.mesh, V = G.hero.pos.constructor;
  out.prop = m?.visible ? r._h613.name : null;
  if (out.prop) {
    const pc = M613.piece613(134, out.prop), sp = (k) => (pc?.spots?.[k]?.p ? new V(...pc.spots[k].p).applyMatrix4(m.matrixWorld) : null);
    const grip = new V().setFromMatrixPosition(m.matrixWorld), base = sp('base'), rose = sp('rose');
    out.propAt = { grip: +(grip.y - r.pos.y).toFixed(2), base: base && +(base.y - r.pos.y).toFixed(2), rose: rose && +(rose.y - r.pos.y).toFixed(2) };
    // (the prop's own points: how deep in what is drawn, from its grip)
    const Pp = m.geometry.attributes.position, st = Math.max(1, Math.floor(Pp.count / 60)); let deep = 0;
    for (let q = 0; q < Pp.count; q += st) { const p = new V().fromBufferAttribute(Pp, q).applyMatrix4(m.matrixWorld); const dd = HC.past(T, grip, p); if (dd > deep) deep = dd; }
    out.propDeep = +deep.toFixed(3);
  }
  if (talk) {
    // (an interruption: spoken to mid-work — the talk pose, the head let down, the prop away, nothing in the thing on the
    //  way; then let go — back to the work, the head up again, the prop back in hand)
    const I = out.talk = { clip: 0, u: [] };
    // (the face's pitch: from the head bone to its furthest point, rad above level — the snout's line)
    const pitch = () => { const { o, pts } = HC.points(r.rig, 400); let far = null, fd = 0; for (const q of pts) { const d = q.distanceTo(o); if (d > fd) { fd = d; far = q; } } return far ? Math.atan2(far.y - o.y, Math.hypot(far.x - o.x, far.z - o.z)) : 0; };
    I.workPitch = +pitch().toFixed(3); I.maxPitch = -9;
    const run = (secs) => { for (let k = 0; k < Math.round(secs / dt); k++) { h.pos.set(hx, G.physics.groundAt(hx, hz), hz); h.onGround = true; h.vy = 0; r.tmr = 999; G.step(dt); if (G.state !== 'play') P.settle(); if (k % Math.round(0.5 / dt) === 0) G.renderer.render(); else G.scene.updateMatrixWorld(); I.clip = Math.max(I.clip, HC.clip(r, HC.tris(r, 1.8)).d); if (I.watch) I.maxPitch = Math.max(I.maxPitch, pitch()); } };
    I.watch = true; r.engage?.(); r.talking = true; run(1.0); I.watch = false; I.maxPitch = +I.maxPitch.toFixed(3);   // (as citizens.js does: engaged, then speaking)
    I.during = { anim: r.rig.anim, u: +(r._hg?.u ?? 0).toFixed(3), prop: r._h613?.mesh?.visible ? r._h613.name : null };
    r.talking = false; r.release?.(); run(3.0);
    I.after = { anim: r.rig.anim, standFor: r.rig.standFor || null, u: +(r._hg?.u ?? 0).toFixed(3), lift: r._wh?.P?.lift ?? null, prop: r._h613?.mesh?.visible ? r._h613.name : null };
    I.clip = +I.clip.toFixed(3);
  }
  if (shot) {
    // (before him and to one side, at his chest's height: the side the thing does not hide him from)
    const y = rig.root.rotation.y, p = rig.root.position, hd = rig.j.head.getWorldPosition(new V()), T2 = HC.tris(r, 3.0);
    const ht = Math.max(1, (hd.y - p.y) / 1.45), cam = (sa) => new V(p.x + Math.sin(sa) * 2.4 * ht, p.y + 1.15 * ht, p.z + Math.cos(sa) * 2.4 * ht);   // (2.4 m off at his chest, for a person of 1.6 m; a Grobo's 2.2: farther)
    const hid = (c) => (HC.past(T2, c, hd) > 0 ? 1 : 0) + (HC.past(T2, c, new V(p.x, p.y + 0.9, p.z)) > 0 ? 1 : 0);
    const sa = hid(cam(y + 0.9)) <= hid(cam(y - 0.9)) ? y + 0.9 : y - 0.9, cc = cam(sa);
    out.cam = sa > y ? 'right' : 'left';
    h.rig.root.visible = false; G.camera.position.copy(cc); G.camera.lookAt(p.x + Math.sin(y) * 0.35, p.y + 0.8 * ht, p.z + Math.cos(y) * 0.35); G.camera.updateMatrixWorld(); G.renderer.render();
  }
  return out;
}, { id, state, dt, shot, who, talk });

const STOPS = [
  ['gar_tap', ['well', {}], 'wateringCan'],
  ['gar_tend', ['well', {}], 'trowel'],
  ['gar_draw', ['project', { c1_water: true, c1_veskGone: true }], 'bucket'],
];
const A = {};
await boot(null);
// (PROBE=who:stop[:state]: any resident at any stop, as Garrick's, measured and shot to SHOTS — a look, not a check)
for (const pr of (process.env.PROBE || '').split(',').filter(Boolean)) {
  const [who, id, st = 'well'] = pr.split(':');
  const r = await garrick(id, [st, st === 'project' ? { c1_water: true, c1_veskGone: true } : {}], 1 / 30, !!SHOTS, who);
  if (SHOTS) await shoot(path.join(SHOTS, `${who}-${id}${OLD || process.env.HEAD613 === 'old' || process.env.HEAD613B === 'old' || process.env.HEADSPREAD === 'old' ? '-old' : ''}.png`));
  measure(`probe ${who}@${id}`, r);
}
for (const [id, state, want] of process.env.GAR === '0' ? [] : STOPS) {
  for (const dt of id === 'gar_draw' ? [1 / 30] : [1 / 30, 1 / 60, 1 / 120]) {
    const shot = !!SHOTS && dt === 1 / 30;
    const r = await garrick(id, state, dt, shot, 'garrick', id !== 'gar_draw' && dt === 1 / 30);
    if (shot) await shoot(path.join(SHOTS, `${id}${OLD || process.env.HEAD613 === 'old' || process.env.HEAD613B === 'old' || process.env.HEADSPREAD === 'old' ? '-old' : ''}.png`));
    const hz = Math.round(1 / dt);
    measure(`${id} @${hz}`, r);
    A[id + hz] = r;
    if (OLD) continue;
    check(`${id} @${hz} Hz: the work pose plays, not stood down (${r.anim})`, r.anim !== 'idle' && !r.standFor, { anim: r.anim, standFor: r.standFor });
    check(`${id} @${hz} Hz: the working hand is on the thing (within 5 cm; the median of four looks over the last second)`, r.hand.d != null && r.hand.d <= 0.05 && (!r.handL || (r.handL.d != null && r.handL.d <= 0.05)), { R: r.hand, L: r.handL });
    check(`${id} @${hz} Hz: no head point past a drawn surface by more than ${CLIP * 100} cm, any frame from the arrival`, r.clip.d <= CLIP, r.clip);
    if (dt === 1 / 30) {
      check(`${id}: the prop in hand is the ${want}`, r.prop === want, { prop: r.prop });
      if (r.talk) {
        const I = r.talk;
        const work = id === 'gar_tap' ? 'reach' : 'kneelWork';
        check(`${id}: spoken to mid-work, he talks, the head let down, the ${want} put away (${JSON.stringify(I.during)})`, I.during.anim === 'talk' && I.during.u < 0.02 && !I.during.prop, I.during);
        check(`${id}: as he straightens to talk the face is never thrown back (its pitch no higher than at work + 0.15 rad, nor above 0.45 rad: ${I.maxPitch} at work ${I.workPitch})`, I.maxPitch <= Math.max(I.workPitch + 0.15, 0.45), { maxPitch: I.maxPitch, workPitch: I.workPitch });
        check(`${id}: let go, back to the work: the head up again, the ${want} in hand (${JSON.stringify(I.after)})`, I.after.anim === work && !I.after.standFor && (I.after.u > 0.3 || r.lift === 0) && I.after.prop === want, I.after);   // (MOLEARM-2412: beside the fountain he works with the head as it hangs, nothing to raise)
        check(`${id}: nothing of the head in the thing through the talk and back (${(I.clip * 100).toFixed(1)} cm)`, I.clip <= CLIP, I);
      }
      if (want === 'wateringCan') check('gar_tap: the can hangs (its base under its grip) with its top at or under the spout (1.12 m) and over the basin\'s foot', r.propAt && r.propAt.base < r.propAt.grip && r.propAt.grip <= 1.2 && r.propAt.base > 0.4, r.propAt);
    }
  }
}

// ---------------------------------------------------------------- B. the sweep
const SWEEP = process.env.SWEEP !== '0';
if (SWEEP) {
  const ALL = !!process.env.ALL;
  const SEL = process.env.STATES ? process.env.STATES.split(',').map(Number) : [0, 2];
  const AREAS = ALL ? 'all' : process.env.AREAS ? process.env.AREAS.split(',') : null;
  const ONLY = process.env.ONLY || '';
  const NAsrc = fs.readFileSync(fileURLToPath(new URL('./no-air.mjs', import.meta.url)), 'utf8');
  // (no-air's chapter states, read from its source: one list for both sweeps)
  const at0 = NAsrc.indexOf('const STATES = [') + 'const STATES = '.length;
  const STATES = (0, eval)('(' + NAsrc.slice(at0, NAsrc.indexOf('\n];', at0) + 2) + ')');
  const install = () => ev(() => {
    const G = game;
    const HELD = 1.0;   // s: from here the hands' plan is in at its full weight (found at 0.5 s, in over 0.25 s)
    const WORK = (window.WORK = { tinker: 1, kneelWork: 1, potting: 1, search: 1, use: 1, pump: 1, pumpGrip: 1, reach: 1, tapTurn: 1, touchWater: 1, door: 1, setDown: 1.2, pickup: 0.95, reachHigh: 1.3, wipe: 1 });
    const NA = (window.NA = {});
    NA.sceneAt = (x, z) => { let best = null, bd = Infinity; for (const [id, R] of Object.entries(G.rooms)) { const c = R?.center || R?.group?.position; if (!c) continue; const d = Math.hypot(x - c.x, z - c.z), lim = R.outdoor ? (R.radius || 320) : 60; if (d < lim && d < bd) { bd = d; best = id; } } return best || 'citadel'; };
    NA.go = (scene, x, z) => {
      const h = G.hero, here = G.room?.id ?? 'citadel';
      if (here !== scene) { if (scene === 'citadel') G.exitRoom({ x, z, a: 0 }, true, true); else G.enterRoom(scene, null, true, true); G.story.refreshCast(); G.step(0.3); P.settle(); }
      const R = G.room;
      if (!R || R.outdoor) { h.pos.set(x, G.physics.groundAt(x, z), z); h.onGround = true; h.vy = 0; if (G.camRig.lba) G.camRig.lba.init = false; G.step(0.2); P.settle(); }
      return G.room?.id ?? 'citadel';
    };
    const RS = () => G.story.interiors?.rounds;
    NA.cases = () => {
      const out = []; let stopAct = null;
      const add = (n, kind, stop, x, z, a, anim, y, stepFn = null) => { if (WORK[anim]) out.push({ who: n.def.id, char: n.def.char, kind, stop, x, z, a: a ?? n.angle, anim, y, stepFn, scene: (n.def.indoor && G.regions.built(n.def.room)) ? n.def.room : (n.def.ambient && n.def.area && (n.def.area === 'citadel' || G.regions.built(n.def.area))) ? n.def.area : NA.sceneAt(x, z), act: stopAct }); };
      for (const n of G.npcs) {
        if (!n.rig?.j?.armR?.hand) continue;
        if (n.stops) {
          if (n.away === 'story' || !n.stops.length) continue;
          for (const s of n.stops) if (!s.seat && !s.door) { stopAct = s.act; add(n, 'round', s.id, s.x, s.z, s.a, n.actAnim(s), s.y, n.stepFor ? () => { delete s._st; return n.stepFor(s); } : null); }
          stopAct = null; continue;
        }
        if (!n.present) continue;
        add(n, 'placed', 'mark', n.pos.x, n.pos.z, n.placed?.a ?? n.angle, n.forceAnim, n.pos.y);
      }
      return out;
    };
    NA.roundCases = () => {
      const out = [], R = RS(); if (!R) return out;
      for (const n of G.npcs) {
        if (n.stops || !n.present) continue;
        let D = null; try { D = R.defFor(n); } catch { D = null; }
        if (!D) continue;
        let stops = null;
        try { if (D.ch) stops = n.placed ? RL.castStops(G, D, n.placed, R.castNav(D)) : null; else { const room = G.regions.built(D.room); if (room && G.room === room && R.onMark(D, n.placed || { x: n.pos.x, z: n.pos.z, anim: n.forceAnim })) stops = R.stops(D, room); } } catch { stops = null; }
        for (const s of stops || []) { if (s.mark) continue; if (WORK[s.act]) out.push({ who: n.def.id, char: n.def.char, kind: 'cast', stop: s.id, x: s.x, z: s.z, a: s.a, anim: s.act, y: n.pos.y, stepFn: R.stepFor ? () => R.stepFor(n, s) : null, scene: G.room?.id ?? 'citadel' }); }
      }
      return out;
    };
    NA.pose = (c0) => { const { stepFn, ...c } = c0; const r = NA.pose1(c); if (!r.stood || !stepFn) return r; const m = stepFn(); return m ? { ...NA.pose1({ ...c, x: m.x, z: m.z }), stepped: true } : r; };
    NA.pose1 = (c) => {
      const n = G.npcs.find((x) => x.def.id === c.who), rig = n.rig, shot = WORK[c.anim];
      if (c.kind !== 'placed' && WH.standsAt?.(c.who, c.stop)) return { ...c, stood: true, listed: true, clip: 0 };
      const keep = { x: n.pos.x, y: n.pos.y, z: n.pos.z, a: n.angle, vis: rig.root.visible, lod: rig.lodN, par: rig.root.parent, nf: rig.noFidget };
      const indoor = G.room && !G.room.outdoor;
      const y = G.physics.groundAt(c.x, c.z, (c.y ?? (indoor ? G.hero.pos.y : 1e9)) + 0.4);
      n.pos.set(c.x, y, c.z); n.angle = c.a;
      rig.root.visible = true; rig.lodN = 0; rig.noFidget = true; if (!rig.root.parent) G.scene.add(rig.root);
      const dt = 1 / 30, frames = Math.round((shot > 1 ? shot + 0.15 : 2.6) / dt);
      const free = rig.handsFree; rig.handsFree = c.act === 'warm';
      rig.standFor = null; rig.t = 0; delete n._hg; if (n._wh) { n._wh.P = null; n._wh.key = ''; n._wh.w = 0; n._wh.pre = ''; }
      rig.play('idle'); rig.update(dt, 0);
      rig.root.position.copy(n.pos); rig.root.rotation.y = n.angle; rig.root.updateMatrixWorld(true);
      const reach = HC.reach(rig);
      rig.play(c.anim);
      G.scene.updateMatrixWorld();
      let T = null, clip = { d: 0 }, held = 0, stood = false, coll = 0;
      for (let i = 0; i < frames; i++) {
        rig.root.position.copy(n.pos); rig.root.rotation.y = n.angle;
        rig.play(c.anim); rig.update(dt, 0);
        rig.root.position.copy(n.pos); rig.root.rotation.y = n.angle;
        rig.root.updateMatrixWorld(true);
        if (rig.anim !== c.anim && i > 20) { stood = true; break; }
        if (!T) T = HC.tris(n, 2.0);
        const k = HC.clip(n, T); if (i * dt >= HELD) held = Math.max(held, k.d); if (k.d > clip.d) clip = { d: k.d, n: k.n, f: i, what: k.what?.name, at: k.at, u: +(n._hg?.u ?? 0).toFixed(2), an: rig.anim, sf: rig.standFor };
        if (i % 6 === 0) coll = Math.max(coll, HC.inCollider(n));
      }
      // (SWEEP_SHOTS: a close-up of the case as posed, at its last frame — the canvas read in the same task as its draw)
      let shotUrl = null;
      if (NA.shoot && NA.shoot.test(`${c.who}@${c.stop}`)) {
        const V = G.hero.pos.constructor, y = rig.root.rotation.y, p = rig.root.position, hd = rig.j.head.getWorldPosition(new V()), ht = Math.max(1, (hd.y - p.y) / 1.45);
        const T2 = HC.tris(n, 3.0), cam = (sa) => new V(p.x + Math.sin(sa) * 2.4 * ht, p.y + 1.15 * ht, p.z + Math.cos(sa) * 2.4 * ht);
        const hid = (q) => (HC.past(T2, q, hd) > 0 ? 1 : 0) + (HC.past(T2, q, new V(p.x, p.y + 0.9, p.z)) > 0 ? 1 : 0);
        let sa = y + 0.9, best = 9; for (const d of [0.9, -0.9, 0.6, -0.6, 1.3, -1.3, 1.7, -1.7]) { const h = hid(cam(y + d)); if (h < best) { best = h; sa = y + d; } }
        const hv = G.hero.rig.root.visible; G.hero.rig.root.visible = false;
        G.camera.position.copy(cam(sa)); G.camera.lookAt(p.x + Math.sin(y) * 0.35, p.y + 0.8 * ht, p.z + Math.cos(y) * 0.35); G.camera.updateMatrixWorld(); G.renderer.render();
        shotUrl = document.querySelector('canvas').toDataURL('image/jpeg', 0.85);
        G.hero.rig.root.visible = hv;
      }
      let gap = null;
      if (!stood && c.anim !== 'wipe') { const sides = ['tinker', 'kneelWork', 'potting', 'search', 'use', 'pump', 'pumpGrip'].includes(c.anim) ? ['R', 'L'] : ['R']; gap = Math.max(...sides.map((s) => CT.handGap(n, s, CT.roots(), 0.8).d ?? 0.8)); }
      const out = { ...c, stood, x: +c.x.toFixed(2), z: +c.z.toFixed(2), a: +(+c.a).toFixed(2), clip: clip.d, held: +held.toFixed(3), clipN: clip.n, clipF: clip.f, clipAt: clip.d ? { what: clip.what, at: clip.at, u: clip.u, an: clip.an, sf: clip.sf } : null, coll, shotUrl, gap: gap == null ? null : +gap.toFixed(3), reach: reach.fwd, lift: n._wh?.P?.lift ?? null, lean: n._wh?.P?.lean ?? null };
      n.pos.set(keep.x, keep.y, keep.z); n.angle = keep.a; rig.root.visible = keep.vis; rig.lodN = keep.lod; rig.noFidget = keep.nf; if (!keep.par) rig.root.parent?.remove(rig.root);
      rig.standFor = null; rig.handsFree = free; rig.play('idle'); rig.root.position.copy(n.pos); rig.root.rotation.y = n.angle;
      return out;
    };
    // (SEARCH=1, HEAD-613: for a case held in, the least change of its stop that clears the head with the hands still on
    //  the thing and the pose not stood down: the stop moved back from the thing, aside, turned — tried smallest first)
    NA.search = (c, o0) => {
      const fx = Math.sin(c.a), fz = Math.cos(c.a), rx = Math.cos(c.a), rz = -Math.sin(c.a), y0 = G.physics.groundAt(c.x, c.z, (c.y ?? 1e9) + 0.4), C = [];
      for (const b of [0, 0.1, 0.2, 0.3, 0.45, 0.6]) for (const sd of [0, 0.15, -0.15, 0.3, -0.3, 0.45, -0.45]) for (const t of [0, 0.25, -0.25, 0.5, -0.5]) if (b || sd || t) C.push({ b, sd, t, cost: b + Math.abs(sd) + Math.abs(t) * 0.6 });
      C.sort((p, q) => p.cost - q.cost);
      let tried = 0;
      for (const k of C) {
        const x = c.x - fx * k.b + rx * k.sd, z = c.z - fz * k.b + rz * k.sd, y = G.physics.groundAt(x, z, y0 + 0.4);
        if (Math.abs(y - y0) > 0.2 || G.physics.blockedAt(x, z, y, 0.25)) continue;
        if (++tried > 40) break;
        const r = NA.pose1({ ...c, x, z, a: c.a + k.t });
        if (!r.stood && r.held <= 0.02 && (r.gap == null || r.gap <= 0.05 || (o0.gap != null && r.gap <= o0.gap + 0.005))) return { b: k.b, sd: k.sd, t: k.t, held: r.held, gap: r.gap, x: +x.toFixed(2), z: +z.toFixed(2), a: +(c.a + k.t).toFixed(3), tried };
      }
      return { none: true, tried };
    };
  });
  const runState = (key, flags) => ev(([key, flags, ONLY, SS, SEARCH]) => {
    const G = game, only = ONLY ? new RegExp(ONLY) : null, out = [], notes = [];
    NA.shoot = SS ? new RegExp(SS) : null;
    setChapter(key, flags);
    G.renderer.render();   // (the draw batches follow the state: drawbatch.js, at the draw)
    const ok = (c) => !only || only.test(`${key}/${c.scene}/${c.who}`);
    const all = NA.cases();
    const scenes = [...new Set(all.map((c) => c.scene))];
    for (const scene of scenes) {
      const mine = all.filter((c) => c.scene === scene);
      let at; try { at = NA.go(scene, mine[0].x, mine[0].z); } catch (e) { notes.push(`${scene}: ${e.message}`); continue; }
      if (at !== scene) { notes.push(`${scene}: the hero is in ${at}`); continue; }
      const list = [...mine, ...NA.roundCases()].filter(ok);
      for (const c of list) {
        if (!G.room || G.room.outdoor) NA.go(scene, c.x + 3 * Math.sin(c.a + 2.6), c.z + 3 * Math.cos(c.a + 2.6));
        if (c === list[0]) G.renderer.render();
        try { const { stepFn, ...o } = NA.pose(c); out.push(o); if (SEARCH && (o.held || 0) > 0.02) o.search = NA.search(c, o); } catch (e) { notes.push(`${c.who} ${c.stop}: ${e.message}`); }
      }
    }
    return { out, notes, scenes };
  }, [key, flags, ONLY, process.env.SWEEP_SHOTS || '', !!process.env.SEARCH]);
  await boot(AREAS); await install();
  const rows = [];
  let n = 0;
  for (const si of SEL) {
    const [key, flags] = STATES[si];
    const tag = key + (Object.keys(flags).length ? '+' + Object.keys(flags).join('+') : '');
    if (n++ && n % 3 === 1) { await boot(AREAS); await install(); }   // (a fresh page every 3 states: the page grows)
    const t0 = Date.now();
    const r = await runState(key, flags);
    for (const o of r.out) {
      if (o.shotUrl && SHOTS) fs.writeFileSync(path.join(SHOTS, `${o.who}-${o.stop}${OLD || process.env.HEAD613 === 'old' || process.env.HEAD613B === 'old' || process.env.HEADSPREAD === 'old' ? '-old' : ''}.jpg`), Buffer.from(o.shotUrl.split(',')[1], 'base64'));
      delete o.shotUrl; rows.push({ state: tag, ...o });
      if (o.search) console.log(`SEARCH ${o.who}@${o.stop} ${o.anim} held ${o.held} at ${o.x},${o.z},${o.a} -> ${JSON.stringify(o.search)}`);
    }
    console.log(`STATE ${tag}: ${r.out.length} cases in ${r.scenes.length} scenes, ${Math.round((Date.now() - t0) / 1000)} s` + (r.notes.length ? ' NOTES ' + JSON.stringify(r.notes.slice(0, 8)) : ''));
  }
  const byKey = new Map();
  for (const r of rows) { const k = `${r.scene}|${r.who}|${r.stop}|${r.anim}|${Math.round(r.x * 4)}|${Math.round(r.z * 4)}`; const p = byKey.get(k); if (!p || r.clip > p.clip) byKey.set(k, { ...r, states: [...(p?.states || []), r.state] }); else p.states.push(r.state); }
  const cases = [...byKey.values()];
  const reach = {}; for (const c of cases) reach[c.char] = Math.max(reach[c.char] || 0, c.reach || 0);
  const longs = Object.entries(reach).filter(([, f]) => f >= 0.3).sort((a, b) => b[1] - a[1]);
  const clip = cases.filter((c) => c.clip > CLIP).sort((a, b) => b.clip - a.clip);
  const stood = cases.filter((c) => c.stood && !c.listed), air = cases.filter((c) => c.gap != null && c.gap > 0.05 && c.act !== 'warm');
  const line = (c) => `${c.scene} ${c.who} (${c.char}) @${c.stop} (${c.x}, ${c.z}) ${c.anim}${c.stepped ? ' stepped' : ''}: head ${(c.clip * 100).toFixed(1)} cm past (held ${((c.held || 0) * 100).toFixed(1)}; ${c.clipN} pts, frame ${c.clipF}), hand ${c.gap == null ? '-' : (c.gap * 100).toFixed(1) + ' cm'}, lean ${c.lean ?? '-'}, lift ${c.lift ?? '-'}, reach ${c.reach} [${c.states[0]}]` + (c.clipAt ? ' ' + JSON.stringify(c.clipAt) : '');
  if (process.env.LIST) for (const c of cases) console.log('CASE ' + line(c));
  for (const c of clip) console.log('CLIP ' + line(c));
  for (const c of stood) console.log(`STOOD ${c.scene} ${c.who} @${c.stop} ${c.anim}`);
  measure('reach (head forward of the head bone, m, by model; >= 0.3)', Object.fromEntries(longs));
  measure('sweep', { states: SEL.map((i) => i), cases: cases.length, headClips: clip.length, headClipsLong: clip.filter((c) => reach[c.char] >= 0.3).length, worstCm: clip[0] ? +(clip[0].clip * 100).toFixed(1) : 0, stoodDown: stood.length, handsOff: air.length, inCollider: cases.filter((c) => c.coll > 0).length, byAnim: cases.reduce((o, c) => { const a = (o[c.anim] ||= [0, 0]); a[0]++; if (c.clip > CLIP) a[1]++; return o; }, {}) });
  if (process.env.SWEEP_OUT) fs.writeFileSync(process.env.SWEEP_OUT, JSON.stringify(cases));
  // (the default base only for the default states: another selection names its own BASE)
  const BASEF = process.env.BASE || (!process.env.STATES && !ALL && !process.env.ONLY ? fileURLToPath(new URL('./gar613-known.json', import.meta.url)) : null);
  if (!OLD) {
    // (held: from 1 s into the pose, the plan at its full weight — a hard check. The way in, and the frames before a
    //  stand-down: no deeper than ?gar613=old had it (BASE: its SWEEP_OUT), the same stands-down as there)
    // (BASE given: a case held in that ?gar613=old had held in as deep is reported as known, not failed — a stop the
    //  layer cannot help within its cap: the stop's placement, listed for the level's owner)
    const key = (c) => `${c.scene}|${c.who}|${c.stop}|${c.anim}`, B = new Map();
    if (BASEF) for (const c of JSON.parse(fs.readFileSync(BASEF, 'utf8'))) { const p = B.get(key(c)); if (!p || c.clip > p.clip) B.set(key(c), c); }
    //  (and, BASE given, a case the layer did not move at all — no lift planned, none in at the deepest frame: the head is
    //  where ?gar613=old has it, the sweep's own order of poses aside)
    const acted = (c) => c.lift > 0 || c.clipAt?.u > 0;
    const known = (c) => BASEF && ((B.has(key(c)) && (c.held || 0) <= (B.get(key(c)).held ?? B.get(key(c)).clip) + 0.01) || !acted(c));
    const held = cases.filter((c) => (c.held || 0) > CLIP && !known(c));
    for (const c of cases.filter((c) => (c.held || 0) > CLIP && known(c))) console.log('KNOWN ' + line(c));
    check(`sweep: no head point past a drawn surface by more than ${CLIP * 100} cm once the work pose is in (${cases.length} cases${BASEF ? '; as deep with ?gar613=old: known' : ''})`, held.length === 0, held.slice(0, 10).map(line));
    if (BASEF) {
      const base = JSON.parse(fs.readFileSync(BASEF, 'utf8'));
      const N = new Map(); for (const c of cases) { const p = N.get(key(c)); if (!p || c.clip > p.clip) N.set(key(c), c); }
      const worse = [...N.values()].filter((c) => c.clip > CLIP && c.clip > (B.get(key(c))?.clip ?? 0) + 0.01 && (c.lift > 0 || c.clipAt?.u > 0));   // (a head the layer did not move: the run's own noise, not this)
      check('sweep: no case\'s head deeper on the way in than with ?gar613=old', worse.length === 0, worse.map((c) => `${line(c)} (old ${((B.get(key(c))?.clip ?? 0) * 100).toFixed(1)})`));
      const st = (L) => new Set(L.filter((c) => c.stood && !c.listed).map((c) => `${c.who}@${c.stop}`)), sn = st(cases), so = st(base);
      // (a stop named since the base was kept is not a new case where the same person, at the same place, at the same work
      //  already stood there: Tobb's tobb_coil, 10.12, is his tobb_stall with a coil of rope)
      const more = [...sn].filter((k) => !so.has(k) && !cases.some((c) => `${c.who}@${c.stop}` === k && base.some((b) => b.stood && b.who === c.who && b.anim === c.anim && Math.hypot(b.x - c.x, b.z - c.z) < 0.3)));
      check(`sweep: nothing stood down that ?gar613=old has working (old ${so.size}, now ${sn.size})`, more.length === 0, more);
      for (const k of [...B.keys()]) if (!N.has(k)) B.delete(k);   // (only the cases this run posed: STATES, ONLY)
      const fixed = [...B.values()].filter((c) => c.clip > CLIP && N.get(key(c)).clip <= CLIP).map((c) => `${c.who}@${c.stop}`);
      measure('sweep vs old', { oldClips: [...B.values()].filter((c) => c.clip > CLIP).length, newClips: [...N.values()].filter((c) => c.clip > CLIP).length, oldHeld: [...B.values()].filter((c) => (c.held ?? c.clip) > CLIP).length, newHeld: held.length, fixed });
    }
    // (a person's face not changed for a graze: the lifts on short heads)
    const short = cases.filter((c) => c.lift > 0 && c.reach < 0.3).map((c) => `${c.who}@${c.stop} lift ${c.lift} reach ${c.reach}`);
    measure('lifts on short heads (reach < 0.3 m)', short);
  }
}
done();
await browser.close();
