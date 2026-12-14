// CAM-SPREAD (registry row 358; owner's rule J: the camera never hides Twinsen or the one talking to him). Spreads the
// talk-camera waves (CAMSCENE613W1/W2) and the free-play fixes to the places VISUAL-SPREAD.md item 6 left open.
// `?camspread=old` gives back the old camera exactly. Automated runtime only (SwiftShader); staged, not played.
//   A  Ballastra's arch quarter, the lower row's walkway (after chapter 13, the `after` state of bpolish-states, the canal
//      balanced): along the eight houses he walks the walkway by input (out from the galleries, z -29.6, and under them, z -30.2) (Classic keys, Follow camera, Far) and turns to the canal; every frame the
//      rays from the lens to his chest and head against every drawn opaque mesh that is nobody's. Twinsen hidden: both
//      cut. Measured: frames hidden while walking / standing, and the longest run.
//   B  The Hamalayi (chapter 7): the REVIEW-HAMALAYI spots still open (the trail's switchback put there, out of the
//      hall's door standing 3 s): the same per-frame rays.
//   C  Talks with residents (never probed by the camscene waves): Principal Island's walkers (principal68s3–s7, chapter
//      17 staged) and the Zeelich isles' indoor people (story/isleslife.js): camscene613w2's judge (Twinsen's chest and
//      head, the speaker's head: in the frame and not both cut) on each line, at 1.2 s and 3.5 s.
//   D  Odile's booth (chapter 1, row 336): from each spot where E picks her, the booth between their heads on screen
//      (bearing 8: the logged spot behind the booth's back wall, where the booth stands between them in the world too);
//      a picture of each at 1.2 s.
// PART=A,B,C,D (default all); MODE=old|new|both (default both). Captures: captures/cam-spread/raw (not committed).
import { launch, open, menu, checker } from './lib/boot.mjs';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { ALL_STATES } from './lib/bpolish-states.mjs';

const { check, done } = checker({ info: 'always' });
const HERE = path.dirname(fileURLToPath(import.meta.url));
const CAP = path.join(HERE, '../captures/cam-spread/raw');
fs.mkdirSync(CAP, { recursive: true });
const PARTS = (process.env.PART || 'A,B,C,D').split(',');
const MODES = process.env.MODE === 'old' ? ['old'] : process.env.MODE === 'new' ? ['new'] : ['old', 'new'];
const Q = { old: '?nocine&camspread=old', new: '?nocine' };
const RES = {};
const t0 = Date.now();
const log = (s) => console.log(`[${((Date.now() - t0) / 1000) | 0}s] ${s}`);

// the page-side judge: rays from the lens to points against every drawn opaque mesh that is nobody's
async function judge(page) {
  await page.evaluate(async () => {
    const THREE = await import('three'), V = THREE.Vector3, G = game, ray = new THREE.Raycaster();
    const vis = (o) => { for (let p = o; p; p = p.parent) if (!p.visible) return false; return true; };
    let cache = null, cacheT = -1;
    const meshes = () => {
      if (cache && cacheT === G._sceneN) return cache;
      const chars = new Set(); for (const a of [G.hero, ...G.npcs, ...(G.enemies || [])]) if (a?.rig?.root) chars.add(a.rig.root);
      const isChar = (o) => { for (let p = o; p; p = p.parent) if (chars.has(p)) return true; return false; };
      const out = []; G.scene.traverse((o) => { if ((o.isMesh || o.isInstancedMesh || o.isBatchedMesh) && !isChar(o) && !o.isSprite) { const m = Array.isArray(o.material) ? o.material[0] : o.material; if (m && !m.transparent && m.opacity !== 0 && m.colorWrite !== false && vis(o)) out.push(o); } });
      cache = out; cacheT = G._sceneN; return out;
    };
    window.__J = {
      fresh() { cache = null; },
      line(p, list) { const cam = G.camera; cam.updateMatrixWorld(); const d = p.clone().sub(cam.position), L = d.length(); ray.set(cam.position, d.normalize()); ray.near = Math.max(0.12, cam.near); ray.far = L - 0.3; const x = ray.intersectObjects(list || meshes(), false).find((q) => { const m = Array.isArray(q.object.material) ? q.object.material[0] : q.object.material; return !(m?.transparent && m.opacity < 0.5); });   /* (one faded since the list was gathered is seen through) */ return x ? (x.object.name || x.object.parent?.name || x.object.type) + '@' + x.distance.toFixed(1) + (window.__pt ? '#' + [x.point.x - __pt.x, x.point.y, x.point.z - __pt.z].map((v) => v.toFixed(1)).join(',') : '') : ''; },
      inF(p) { const c = p.clone().project(G.camera); return Math.abs(c.x) <= 0.95 && Math.abs(c.y) <= 0.95 && c.z < 1; },
      // Twinsen: { hid: both rays cut or out of the frame, cut: names, arm: lens to his pivot }
      hero() {
        const h = G.hero.pos, list = meshes();
        const chest = new V(h.x, h.y + 1.0, h.z), head = new V(h.x, h.y + 1.5, h.z);
        const cut = [this.line(chest, list), this.line(head, list)].filter(Boolean), inF = this.inF(chest) || this.inF(head);
        const c = G.camera.position;
        const hj = G.hero.rig?.j?.head, crown = new V(h.x, hj ? hj.getWorldPosition(new V()).y + 0.18 : h.y + 1.85, h.z);
        return { hid: cut.length >= 2 || !inF, part: cut.length === 1, crown: !!this.line(crown, list), cut, inF, arm: +Math.hypot(c.x - h.x, c.y - h.y - 1.4, c.z - h.z).toFixed(2), cam: [c.x, c.y, c.z].map((v) => +v.toFixed(2)) };
      },
    };
  });
}

// ---------------------------------------------------------------- A: Ballastra's lower row walkway
async function partA(mode) {
  const { browser, page } = await launch({ width: 960, height: 540 });
  const ev = (f, a) => page.evaluate(f, a);
  await open(page, Q[mode]);
  await menu(page, 'new');
  await judge(page);
  if (process.env.ATRACE) await ev(() => { window.__trace = true; });
  const N3 = ALL_STATES.find(([n]) => n === 'after');
  const setup = await ev(async ([F, key]) => {
    const G = game, f = G.flags;
    for (let i = 0; i < 80 && G.state !== 'play'; i++) { G.input.taps.add('KeyE'); G.step(0.05); }
    for (const k of Object.keys(f)) if (/^(bl_|bh_|wk_|nwb_|ep_bl|fx_wl)/.test(k)) delete f[k];
    Object.assign(f, F, { chapterKey: key, chapter: G.story.chapters.findIndex((c) => c.key === key) }); delete f.exp_base;
    G.hero.hasBall = true; G.hero.hasSword = true; G.settings.controls = 'classic'; G.settings.camera = 'follow'; G.settings.camDist = 'far'; G.camRig.setMode('follow'); G.applySettings();
    G.story.applyFlags(); G.step(0.2); P.settle();
    await G.regions.buildAsync(['ballastra', 'bl_arches', 'bl_gardens'], 'camspread');
    P.release(); G.regions.ensure('bl_arches', 'camspread'); G.enterRoom('bl_arches', null, true, true); G.doorCool = 0; G.step(0.3); G.story.refreshCast(); P.settle();
    const R = G.room, A = G.regions.built('bl_arches')?.arches, o = G.regions.built('bl_arches').center;
    if (A && A.canal.level !== 1) { A.canal.setLevel(1, true); G.step(0.1); }
    return { room: R?.id, level: A?.canal.level, o: { x: o.x, z: o.z }, walk: A?.plan?.WALK, walkY: A?.plan?.WALK_Y };
  }, [N3[2], N3[1]]);
  log(`A ${mode} setup ${JSON.stringify(setup)}`);
  const o = setup.o, out = [];
  // eight houses' fronts: walk 4 m along the walkway, then turn to the canal (Left or Right held until he faces +z), stand
  const XS = [-16, -11, -6, -1, 4, 9, 14];
  for (const zw of [-29.6, -30.2]) for (const x of XS) for (const dir of [1, -1]) {
    if ((process.env.AZ && +process.env.AZ !== zw) || (process.env.AX && +process.env.AX !== x) || (process.env.ADIR && +process.env.ADIR !== dir)) continue;
    const r = await ev(([ox, oz, x, dir, zw]) => {
      const G = game, h = G.hero, rig = G.camRig, I = G.input;
      const sx = ox + x - dir * 2, sz = oz + zw, y = G.physics.groundAt(sx, sz, 3);
      h.pos.set(sx, y, sz); h.vy = 0; h.onGround = true; h.angle = dir > 0 ? Math.PI / 2 : -Math.PI / 2; h.vel?.set?.(0, 0); h.resetMotion?.();
      rig.tk = null; if (rig.ch) rig.ch.init = false; if (rig.lba) rig.lba.init = false; rig.snap?.(); G.step(1.0);
      __J.fresh(); window.__pt = { x: ox, z: oz };
      const F = [];
      const _d = new (G.camera.position.constructor)();
      const rec = (ph) => { const j = __J.hero(); G.camera.getWorldDirection(_d); F.push({ ph, hid: j.hid, part: j.part, crown: j.crown, arm: j.arm, cut: j.cut[0] || '', c: j.cam, yaw: Math.atan2(_d.x, _d.z), pit: Math.asin(Math.max(-1, Math.min(1, _d.y))), w: window.__trace ? (() => { const W = rig.why || {}, C = rig.ch || {}; return Object.entries(W).filter(([k, v]) => typeof v === 'number' ? Math.abs(v) > 1e-3 : v && typeof v !== 'object').map(([k, v]) => k + ':' + (typeof v === 'number' ? +v.toFixed(3) : v)).join(' ') + ' | sw ' + (+(C.sw ?? 0).toFixed(2)) + '>' + (+(C.swGoal ?? 0).toFixed(2)) + ' rise ' + (+(C.rise ?? 0).toFixed(2)) + '>' + (+(C.riseGoal ?? 0).toFixed(2)) + ' want ' + (+(C.want ?? 0).toFixed(2)) + ' solid ' + (rig._solidAt?.(G.camera.position, 0.05) ? 1 : 0) + ' z ' + (h.pos.z - oz).toFixed(2); })() : '' }); };
      // walk 4 m (Up)
      I.keys.add('ArrowUp'); for (let i = 0; i < 90 && Math.abs(h.pos.x - (sx + dir * 4)) > 0.2; i++) { G.step(1 / 30); rec('walk'); } I.keys.delete('ArrowUp');
      // turn to face the canal (+z): Classic, Left turns anticlockwise seen from above
      const want = 0; let k = 0;
      for (; k < 60; k++) { const d = Math.atan2(Math.sin(want - h.angle), Math.cos(want - h.angle)); if (Math.abs(d) < 0.08) break; const key = d > 0 ? 'ArrowLeft' : 'ArrowRight'; I.keys.clear(); I.keys.add(key); G.step(1 / 30); rec('turn'); }
      I.keys.clear();
      // a step toward the water and stand 3 s
      I.keys.add('ArrowUp'); for (let i = 0; i < 8; i++) { G.step(1 / 30); rec('step'); } I.keys.delete('ArrowUp');
      for (let i = 0; i < 90; i++) { G.step(1 / 30); rec('stand'); }
      const hidW = F.filter((f) => f.ph !== 'stand' && f.hid).length, hidS = F.filter((f) => f.ph === 'stand' && f.hid).length, crownS = F.filter((f) => f.ph === 'stand' && !f.hid && f.crown).length;
      let run = 0, best = 0; for (const f of F) { run = f.hid ? run + 1 : 0; best = Math.max(best, run); }
      const cuts = {}; for (const f of F) if (f.hid && f.cut) { const n = f.cut.replace(/@.*/, ''); cuts[n] = (cuts[n] || 0) + 1; }
      const samp = F.filter((f) => f.hid && f.ph === 'stand').map((f) => f.cut).filter((c, i, a) => a.indexOf(c) === i).slice(0, 4);
      const mi = F.reduce((b, f, i) => (f.arm < F[b].arm ? i : b), 0);
      let step = 0, turn = 0, si = 0; for (let i = 1; i < F.length; i++) { const a = F[i - 1], b = F[i]; const st = Math.hypot(b.c[0] - a.c[0], b.c[1] - a.c[1], b.c[2] - a.c[2]); if (st > step) { step = st; si = i; } const dy = Math.abs(Math.atan2(Math.sin(b.yaw - a.yaw), Math.cos(b.yaw - a.yaw))); turn = Math.max(turn, Math.hypot(dy, b.pit - a.pit) * 180 / Math.PI); }
      if (window.__trace) window.__tr = F.map((f, i) => `${i} ${f.ph} arm ${f.arm} cam ${f.c.map((v, k) => (k === 0 ? v - ox : k === 2 ? v - oz : v).toFixed(2))} hid ${f.hid ? 1 : 0} ${f.cut} yaw ${(f.yaw * 57.3).toFixed(1)} pit ${(f.pit * 57.3).toFixed(1)} ${f.w}`);
      return { si: F[si] ? si + ' ' + F[si].ph : '', zw, step: +step.toFixed(2), turn: +turn.toFixed(1), close: F.filter((f) => f.arm < 2.5).length, minAt: F[mi].ph + '#' + mi, samp, cam: __J.hero().cam.map((v, i) => i === 0 ? +(v - ox).toFixed(2) : i === 2 ? +(v - oz).toFixed(2) : v), x, dir, n: F.length, hidW, hidS, longest: +(best / 30).toFixed(2), minArm: Math.min(...F.map((f) => f.arm)), endArm: F[F.length - 1].arm, cuts, crownS, face: +h.angle.toFixed(2), at: [+(h.pos.x - ox).toFixed(2), +(h.pos.z - oz).toFixed(2)] };
    }, [o.x, o.z, x, dir, zw]);
    if (process.env.ATRACE) console.log((await ev(() => window.__tr)).join('\n'));
    out.push(r);
    log(`A ${mode} z ${zw} x ${x} dir ${dir}: step ${r.step} m (${r.si}) turn ${r.turn} deg/frame; hidden walk ${r.hidW} stand ${r.hidS} crown ${r.crownS} (of ${r.n} frames) longest ${r.longest}s arm min ${r.minArm} (${r.minAt}, ${r.close} frames < 2.5 m) end ${r.endArm} at ${r.at} cam ${r.cam} ${JSON.stringify(r.cuts)} ${JSON.stringify(r.samp)}`);
    await ev(() => { game.frame?.(1 / 60, true); game.renderer.render(); });
    await page.screenshot({ path: path.join(CAP, `A-${mode}-z${-zw * 10}-x${x}-${dir > 0 ? 'e' : 'w'}.jpg`), type: 'jpeg', quality: 70 });
  }
  await browser.close();
  const sum = { frames: out.reduce((s, r) => s + r.n, 0), hidden: out.reduce((s, r) => s + r.hidW + r.hidS, 0), stand: out.reduce((s, r) => s + r.hidS, 0), longest: Math.max(...out.map((r) => r.longest)), spots: out.filter((r) => r.hidS > 0).length, close: out.reduce((s, r) => s + r.close, 0), minArm: Math.min(...out.map((r) => r.minArm)), step: Math.max(...out.map((r) => r.step)), turn: Math.max(...out.map((r) => r.turn)), under: out.filter((r) => r.zw < -30).reduce((s, r) => s + r.hidW + r.hidS, 0), stand296: out.filter((r) => r.zw > -30).reduce((s, r) => s + r.hidS, 0), crown: out.reduce((s, r) => s + r.crownS, 0) };
  log(`MEASURE A ${mode}: ${JSON.stringify(sum)}`);
  return sum;
}


// ---------------------------------------------------------------- C: talks with residents (camscene613w2's judge)
const fx = (f) => JSON.parse(fs.readFileSync(path.join(HERE, 'fixtures/campaign', f + '.save.json'), 'utf8')).origins.flatMap((o) => o.localStorage).find((kv) => kv.name === 'lba3_save_v1').value;
const EP = { prologueDone: true, intro: true, chapter: 16, chapterKey: 'home',
  c1_started: true, c1_done: true, c1_water: true, c1_radio: true, c1_veskGone: true, c1_plan: true, c2_shield: true, c2_veskDown: true,
  c4_pump: true, c4_notebook: true, c4_carving: true, c5_planned: true, c5_vent: true, c5_glider: true, c6_trip1: true, c6_trip2: true, c6_up: true, c7_vent: true,
  c8_home: true, c8_gilbert: true, c8_pippa: true, c8_farmer1: true, c8_farmer2: true, c8_farmer3: true, c8_zoeDone: true, c8_vesk: true, c9_heard: true, c9_dallan: true, c9_vote: true,
  c10_started: true, c10_okuAsk: true, c10_miraAsk: true, c10_pim: true, c10_mill: true, c10_valves: true, c10_light: true, c10_bore: true, c10_dome: true, c10_done: true,
  c3_turned: true, c3_done: true, c3_veskHelped: false, ep_dinner: true, ep_free: true, c17_flare: true, c17_morning: true, c17_letter: true, c17_arrived: true, c17_council_open: true, c17_cat: 6 };
const MAXL = +process.env.MAXL || 3;
let SKIPPED = [];   // (residents E never reached from a free spot, or absent: not measured)
async function talkJudge(page) {
  await page.evaluate(async () => {
    const THREE = await import('three'), V = THREE.Vector3, G = game, h = G.hero;
    window.__lines = 0; window.__text = '';
    if (!G.__flWrapped) { const fl = G.faceLine.bind(G); G.faceLine = (t) => { __lines++; __text = String(t).slice(0, 60); return fl(t); }; G.__flWrapped = true; }
    window.__look = () => {
      __J.fresh();
      const chest = new V(h.pos.x, h.pos.y + 1.0, h.pos.z), head = new V(h.pos.x, h.pos.y + 1.5, h.pos.z);
      const s = G.speaker, sp = s && s !== h && s.pos ? s : (window.__to?.present ? __to : null);
      const sh = sp ? (sp.rig?.j?.head ? sp.rig.j.head.getWorldPosition(new V()) : new V(sp.pos.x, sp.pos.y + 1.5, sp.pos.z)) : null;
      const cut = [__J.line(chest), __J.line(head)].filter(Boolean), inFrame = __J.inF(chest) || __J.inF(head);
      return { st: G.state, sp: s === h ? 'hero' : s ? (s.def?.id ?? '?') : 'voice', text: __text, cut, inFrame, spk: sp ? { inFrame: __J.inF(sh), cut: __J.line(sh), d: +Math.hypot(sp.pos.x - h.pos.x, sp.pos.z - h.pos.z).toFixed(1) } : null,
        room: G.room?.id ?? 'out', shot: (() => { const S = G.camRig.tk; return S?.shot ? { why: S.shot.why ?? null, k: +S.k.toFixed(2) } : null; })(), up: +(G.camera.position.y - h.pos.y).toFixed(2), hero: [h.pos.x, h.pos.z].map((v) => +v.toFixed(2)) };
    };
    // stand him on a free spot 1.5 m from n (in front first) from which E picks n, and talk
    window.__talk = (id) => {
      const n = G.npcs.find((q) => q.def.id === id);
      if (n?.present && !n.rig?.root?.visible && n.pos) { h.pos.set(n.pos.x + 3, G.physics.groundAt(n.pos.x + 3, n.pos.z, n.pos.y + 2), n.pos.z); h.onGround = true; for (let i = 0; i < 30 && !n.rig?.root?.visible; i++) G.step(1 / 30); }
      if (!n?.present || !n.rig?.root?.visible) return { id, err: 'absent' + (n ? (n.present ? ' (culled)' : ' (not present)') : ' (no npc)') };
      if (G.state !== 'play') return { id, err: 'state ' + G.state };
      const BEARS = [0, 0.79, -0.79, 1.57, -1.57, 2.36, -2.36, 3.14]; let why = '';
      for (const db of BEARS) {
        const a = (n.angle ?? 0) + db, x = n.pos.x + Math.sin(a) * 1.5, z = n.pos.z + Math.cos(a) * 1.5;
        // (the spot must have floor at his level: a room's spot past its wall is no place to stand)
        const y = G.physics.groundAt(x, z, n.pos.y + 1); if (!isFinite(y) || Math.abs(y - n.pos.y) > (/^ih_/.test(G.room?.id || '') ? 0.35 : 1.2)) { why += 'f'; continue; }
        if (G.physics.blockedAt?.(x, z, y + 0.3, 0.3)) { why += 'b'; continue; }
        h.pos.set(x, y, z); h.onGround = true; h.vy = 0; h.angle = Math.atan2(n.pos.x - x, n.pos.z - z);
        G.camRig.tk = null; if (G.camRig.lba) G.camRig.lba.init = false; if (G.camRig.ch) G.camRig.ch.init = false; G.camRig.snap?.();
        for (let i = 0; i < 8; i++) G.step(1 / 30);
        if (Math.hypot(h.pos.x - x, h.pos.z - z) > 0.15) { why += 'm'; continue; }
        G.revealForce = true;
        const it = G.findInteractable(); if (!(it?.kind === 'npc' && it.npc === n)) { why += 'p'; continue; }
        // (a minor resident's one short line goes over his head, a remark: no box, the camera as it was; walkers.js)
        window.__to = n; const l0 = __lines; G.tryInteract();
        const rem = () => G.remarks?.cur?.n === n;
        for (let i = 0; i < 30 && __lines === l0 && !rem(); i++) G.step(1 / 30);
        if (rem()) __text = String(G.remarks.el?.textContent || '').slice(0, 60);
        return { id, ok: __lines > l0 || rem(), remark: rem(), st: G.state, bear: db };
      }
      return { id, err: 'no free spot ' + why };
    };
  });
}
async function talkLines(page, mode, tag, ids, out) {
  const ev = (f, a) => page.evaluate(f, a);
  for (const id of ids) {
    const st = await ev((id) => __talk(id), id);
    if (!st.ok) { log(`  ${id}: no talk (${st.err || st.st})`); SKIPPED.push(`${tag}:${id}`); continue; }
    for (let li = 0; li < MAXL; li++) {
      const m = await ev(() => { for (let i = 0; i < 36; i++) game.step(1 / 30); game.frame?.(1 / 60, true); game.renderer.render(); return __look(); });
      const file = `C-${mode}-${tag}-${id}-${li}.jpg`;
      await page.screenshot({ path: path.join(CAP, file), type: 'jpeg', quality: 70 });
      const late = await ev((rm) => { let i = 0; for (; i < (rm ? 30 : 69) && (rm ? game.remarks?.cur?.n === __to : game.state === 'dialog'); i++) game.step(1 / 30); return i === (rm ? 30 : 69) ? __look() : null; }, !!st.remark);
      const r = { who: id, tag, file, bear: st.bear, remark: !!st.remark, ...m, late };
      out.push(r);
      const tw = (s) => s.cut.length >= 2 || !s.inFrame, sp = (s) => !!(s.spk && (!s.spk.inFrame || s.spk.cut));
      r.twBad = tw(m) || (!!late && tw(late)); r.spBad = sp(m) || (!!late && sp(late));
      log(`  ${r.twBad || r.spBad ? 'FAIL' : 'ok  '} ${file} ${id}>${st.remark ? 'remark' : m.sp} [${m.room}] tw:${tw(m) ? (m.inFrame ? 'hidden ' + m.cut.join('|') : 'out') : m.cut.length ? 'partly ' + m.cut[0] : 'seen'} sp:${m.spk ? (sp(m) ? (m.spk.inFrame ? 'hidden ' + m.spk.cut : 'out') : 'seen') + ' ' + m.spk.d + 'm' : '-'} up ${m.up} ${JSON.stringify(m.shot)}${late ? ' late:' + (tw(late) ? 'TW-HIDDEN ' + late.cut.join('|') + ' ' : '') + (sp(late) ? 'SP-HIDDEN ' + (late.spk.inFrame ? late.spk.cut : 'out') : 'ok') : ''} "${m.text}"`);
      if (st.remark) break;
      const nxt = await ev(() => { const G = game, l0 = __lines; for (let i = 0; i < 600 && __lines === l0; i++) { if (G.state === 'dialog' && i % 12 === 0) G.input.taps.add('KeyE'); if (G.state === 'play' && i > 20) break; G.step(1 / 30); } return __lines !== l0 && G.state === 'dialog'; });
      if (!nxt) break;
    }
    await ev(() => { const G = game; for (let i = 0; i < 900 && G.state !== 'play'; i++) { if (G.state === 'dialog' && i % 12 === 0) G.input.taps.add('KeyE'); G.step(1 / 30); } if (G.state !== 'play') G.setState('play'); if (G.screen) G.hideScreens?.(); G.remarks?.close?.('key'); });
  }
}
async function loadSave(page, save) {
  await page.evaluate((v) => localStorage.setItem('lba3_save_v1', v), save);
  return page.evaluate(async () => {
    const G = game; G.testFreeze = false; G.startContinue(); const t0 = performance.now();
    while ((G._loadingAreas || G.state !== 'play' || G.trans) && performance.now() - t0 < 300000) { await new Promise((r) => setTimeout(r, 100)); if (G.state === 'dialog' && !G._loadingAreas && !G.trans) G.input.taps.add('KeyE'); }
    G.testFreeze = true; P.settle(); G.settings.camera = 'follow'; G.settings.camDist = 'far'; G.camRig.setMode('follow'); G.applySettings();
    return { state: G.state, room: G.room?.id ?? 'outdoor', key: G.flags.chapterKey };
  });
}

const IL_DOORS = { il_ulla: 'otringal-3--59', il_tanek: 'otringal--1--53', il_obo: 'otringal-17--71', il_mila: 'knartas-19--20', il_nessa: 'knartas-19--22', il_pudd: 'platform-27-12', il_rudd: 'undergas-8--39', il_avra: 'otringal--4--60', il_ione: 'otringal-52--60', il_jaspa: 'knartas-28-29', il_zuzz: 'mosquibee-26-15', il_zett: 'orchard-4-28' };
async function isles(page, mode, tag, out, ONLYC) {
  const ev = (f, a) => page.evaluate(f, a);
  const done = new Set(out.filter((r) => /^il_/.test(r.who)).map((r) => r.who));
  const home = await ev((D) => { const G = game, st = Object.values(G.story).find((v) => v?.constructor?.name === 'IslesLife') || G.story.isles; return Object.keys(D).filter((id) => st?.home ? st.home(id) : true); }, IL_DOORS);
  log(`C ${mode} ${tag} indoor people at home: ${home.join(',')}`);
  for (const id of home) {
    if (done.has(id) || (ONLYC && !ONLYC.includes(id))) continue;
    const room = await ev(async ([id, door]) => {
      const G = game, { roomOf } = await import('/src/game/ihomes.js'), rid = roomOf(door);
      G.enterRoom(rid, null, true); G.testFreeze = false; const t0 = performance.now();
      while ((G._loadingAreas || G.state !== 'play' || G.trans || G.room?.id !== rid) && performance.now() - t0 < 120000) { await new Promise((r) => setTimeout(r, 100)); if (G.state === 'dialog') G.input.taps.add('KeyE'); }
      G.testFreeze = true; P.settle(); G.story.refreshCast?.(); G.step(0.5);
      const m = G.npcs.find((q) => q.def.id === id);
      return { rid, in: G.room?.id, present: !!m?.present };
    }, [id, IL_DOORS[id]]);
    log(`C ${mode} ${tag} ${id} room ${JSON.stringify(room)}`);
    if (room.in === room.rid && room.present) await talkLines(page, mode, tag, [id], out);
  }
}
async function partC(mode) {
  const out = []; SKIPPED = [];
  const ONLYC = process.env.CWHO ? process.env.CWHO.split(',') : null;
  // C1: Principal Island's residents, chapter 17 (staged as camscene613w2 stages it), out of doors
  if (!process.env.CSKIP?.includes('p68')) {
    const { browser, page } = await launch({ width: 960, height: 540 });
    const ev = (f, a) => page.evaluate(f, a);
    await open(page, Q[mode]);
    await menu(page, 'new');
    await judge(page); await talkJudge(page);
    const ids = await ev(async (F) => {
      const G = game; for (let i = 0; i < 80 && G.state !== 'play'; i++) { G.input.taps.add('KeyE'); G.step(0.05); }
      for (const k of Object.keys(G.flags)) if (/^(c17_|c18|p68_)/.test(k)) delete G.flags[k];
      const i = G.story.chapters.findIndex((c) => c.key === 'home');
      Object.assign(G.flags, F, { chapter: i, chapterKey: 'home' }); G.hero.hasBall = true; G.hero.hasSword = true;
      G.settings.camera = 'follow'; G.settings.camDist = 'far'; G.camRig.setMode('follow'); G.applySettings();
      G.story.applyFlags?.();
      // (the island is a room of its own, entered as tests/p68-s3.mjs enters it)
      G.enterRoom('p68', null, true); for (let i = 0; i < 40; i++) G.step(0.05);
      G.testFreeze = false; const t0 = performance.now();
      while ((G._loadingAreas || G.trans || !G.regions.built('p68')?.p68s3?.ready?.()) && performance.now() - t0 < 240000) { await new Promise((r) => setTimeout(r, 200)); if (G.state === 'dialog') G.input.taps.add('KeyE'); }
      G.testFreeze = true; for (let k = 0; k < 20; k++) G.step(0.05); P.settle();
      const R = G.regions.built('p68'), ros = new Set(R?.p68s3?.roster?.() || []);
      window.__room = G.room?.id ?? 'outdoor';
      return G.npcs.filter((n) => n.present && n.ambient && ros.has(n.def.id)).map((n) => n.def.id);
    }, EP);
    log(`C ${mode} p68 room after exitRoom: ${await ev(() => window.__room)}`);
    log(`C ${mode} p68 residents present: ${ids.length} ${ids.join(',')}`);
    await talkLines(page, mode, 'p68', ONLYC ? ids.filter((i) => ONLYC.includes(i)) : ids, out);
    if (!process.env.CSKIP?.includes('home')) await isles(page, mode, 'home', out, ONLYC);
    await browser.close();
  }
  // C2: the isles' indoor people (story/isleslife.js), chapter 9 (the council: five residents at home and the rooms' own
  //  five); chapter 17 above (the epilogue's `home`: Obo and Nessa)
  if (!process.env.CSKIP?.includes('c9')) {
    const { browser, page } = await launch({ width: 960, height: 540 });
    await open(page, Q[mode]);
    const ld = await loadSave(page, fx('base-12'));
    await judge(page); await talkJudge(page);
    log(`C ${mode} c9 ${JSON.stringify(ld)}`);
    await isles(page, mode, 'c9', out, ONLYC);
    await browser.close();
  }
  const tw = out.filter((r) => r.twBad), sp = out.filter((r) => r.spBad);
  const sum = { lines: out.length, people: new Set(out.map((r) => r.who)).size, twFail: tw.length, spFail: sp.length, files: [...new Set([...tw, ...sp].map((r) => r.file))], skipped: SKIPPED.slice() };
  log(`MEASURE C ${mode}: ${JSON.stringify(sum)}`);
  fs.writeFileSync(path.join(CAP, `../C-${mode}.json`), JSON.stringify(out, null, 1));
  return sum;
}

// ---------------------------------------------------------------- B: the Hamalayi's open camera spots (chapter 7)
async function partB(mode) {
  const { browser, page } = await launch({ width: 960, height: 540 });
  const ev = (f, a) => page.evaluate(f, a);
  await open(page, Q[mode]);
  const ld = await loadSave(page, fx('base-10'));
  await judge(page);
  log(`B ${mode} ${JSON.stringify(ld)}`);
  // a frame's near-lens cover: of 15 rays through the frame (5 x 3), how many meet scenery within 1.2 m of the lens
  await ev(async () => {
    const THREE = await import('three'), G = game, rc = new THREE.Raycaster();
    window.__near = () => {
      const cam = G.camera; cam.updateMatrixWorld(); let n = 0;
      for (const sx of [-0.8, -0.4, 0, 0.4, 0.8]) for (const sy of [-0.6, 0, 0.6]) { rc.setFromCamera(new THREE.Vector2(sx, sy), cam); rc.near = 0.05; rc.far = 1.2; if (__J.line && rc.intersectObjects(window.__Jm || (window.__Jm = (() => { const out = []; G.scene.traverse((o) => { if ((o.isMesh || o.isInstancedMesh || o.isBatchedMesh) && !o.isSprite && o.visible) { const m = Array.isArray(o.material) ? o.material[0] : o.material; if (m && !m.transparent && m.opacity !== 0) out.push(o); } }); return out; })()), false).length) n++; }
      return n;
    };
  });
  const out = {};
  // B1: out of the hall's door, standing 3 s
  out.hall = await ev(async () => {
    const G = game; G.enterRoom('ham_hall', null, true); G.testFreeze = false; const t0 = performance.now();
    while ((G._loadingAreas || G.state !== 'play' || G.trans || G.room?.id !== 'ham_hall') && performance.now() - t0 < 120000) { await new Promise((r) => setTimeout(r, 100)); if (G.state === 'dialog') G.input.taps.add('KeyE'); }
    G.testFreeze = true; P.settle(); G.step(0.5);
    const e = G.room.exits.find((x) => !x.room) || G.room.exits[0];
    const F = [];
    const r = P.through(e.x, e.z, { maxT: 20 });
    window.__Jm = null; __J.fresh();
    for (let i = 0; i < 120; i++) { G.step(1 / 30); const j = __J.hero(); F.push({ hid: j.hid, arm: j.arm, near: __near(), cut: j.cut[0] || '' }); }
    let run = 0, best = 0; for (const f of F) { run = f.hid ? run + 1 : 0; best = Math.max(best, run); }
    return { to: G.room?.id ?? 'out', r: r.r, hid: F.filter((f) => f.hid).length, longest: +(best / 30).toFixed(2), nearFrames: F.filter((f) => f.near >= 3).length, nearMax: Math.max(...F.map((f) => f.near)), minArm: Math.min(...F.map((f) => f.arm)), n: F.length, cuts: [...new Set(F.filter((f) => f.hid).map((f) => f.cut.replace(/@.*/, '')))] };
  });
  log(`B ${mode} hall door: ${JSON.stringify(out.hall)}`);
  await ev(() => { game.frame?.(1 / 60, true); game.renderer.render(); });
  await page.screenshot({ path: path.join(CAP, `B-${mode}-hall.jpg`), type: 'jpeg', quality: 70 });
  // B2: the REVIEW-HAMALAYI spots, walked onto by input from four headings
  const SPOTS = [['bend', 4329.5, 24], ['gate', 4294, 60], ['bridge', 4294, 34.5], ['falls', 4291.5, -7], ['heat', 4320, -17], ['obsdoor', 4286, -64.8]];
  out.spots = [];
  for (const [nm, x, z] of SPOTS) for (const a of [0, Math.PI / 2, Math.PI, -Math.PI / 2]) {
    const r = await ev(([x, z, a]) => {
      // (hamalayi-inventory.md's method: put 1.5 m before the spot, Up held 0.6 s onto it, then 2.5 s of play)
      const G = game, h = G.hero; G.exitRoom({ x: x - Math.sin(a) * 1.5, z: z - Math.cos(a) * 1.5, a }, true, true); G.step(0.05); h.angle = a; h.vel?.set?.(0, 0);
      G.camRig.tk = null; if (G.camRig.ch) G.camRig.ch.init = false; if (G.camRig.lba) G.camRig.lba.init = false; G.camRig.snap?.(); G.step(0.5);
      window.__Jm = null; __J.fresh(); const F = [];
      G.input.keys.add('ArrowUp'); for (let i = 0; i < 18; i++) { G.step(1 / 30); const j = __J.hero(); F.push({ hid: j.hid, arm: j.arm, near: __near(), cut: j.cut[0] || '' }); } G.input.keys.delete('ArrowUp');
      for (let i = 0; i < 75; i++) { G.step(1 / 30); const j = __J.hero(); F.push({ hid: j.hid, arm: j.arm, near: __near(), cut: j.cut[0] || '' }); }
      let run = 0, best = 0; for (const f of F) { run = f.hid ? run + 1 : 0; best = Math.max(best, run); }
      return { hid: F.filter((f) => f.hid).length, longest: +(best / 30).toFixed(2), nearFrames: F.filter((f) => f.near >= 3).length, endArm: F[F.length - 1].arm, cuts: [...new Set(F.filter((f) => f.hid).map((f) => f.cut.replace(/@.*/, '')))] };
    }, [x, z, a]);
    out.spots.push({ nm, a: +a.toFixed(2), ...r });
    if (r.hid || r.nearFrames) log(`B ${mode} ${nm} a ${a.toFixed(2)}: ${JSON.stringify(r)}`);
  }
  await browser.close();
  const sum = { hallHid: out.hall.hid, hallLongest: out.hall.longest, hallNear: out.hall.nearFrames, spotsHid: out.spots.reduce((s, r) => s + r.hid, 0), spotsLongest: Math.max(...out.spots.map((r) => r.longest)), spotsNear: out.spots.reduce((s, r) => s + r.nearFrames, 0), spotsBad: out.spots.filter((r) => r.hid > 0).map((r) => r.nm + '@' + r.a) };
  log(`MEASURE B ${mode}: ${JSON.stringify(sum)}`);
  return sum;
}

// ---------------------------------------------------------------- D: Odile's booth, chapter 1 (row 336)
async function partD(mode) {
  const { browser, page } = await launch({ width: 960, height: 540 });
  const ev = (f, a) => page.evaluate(f, a);
  await open(page, Q[mode]);
  const ld = await loadSave(page, fx('base-01'));
  await judge(page); await talkJudge(page);
  log(`D ${mode} ${JSON.stringify(ld)}`);
  await ev(async () => {
    const THREE = await import('three'), V = THREE.Vector3, G = game, rc = new THREE.Raycaster();
    // of 7 points on the screen between their two heads, how many show scenery nearer the lens than both of them
    window.__between = (n) => {
      const h = G.hero, cam = G.camera; cam.updateMatrixWorld(); __J.fresh();
      const a = new V(h.pos.x, h.pos.y + 1.45, h.pos.z), b = n.rig?.j?.head ? n.rig.j.head.getWorldPosition(new V()) : new V(n.pos.x, n.pos.y + 1.5, n.pos.z);
      const pa = a.clone().project(cam), pb = b.clone().project(cam), dmin = Math.min(a.distanceTo(cam.position), b.distanceTo(cam.position));
      let k = 0; const list = []; G.scene.traverse((o) => { if ((o.isMesh || o.isInstancedMesh || o.isBatchedMesh) && o.visible && !o.isSprite) list.push(o); });
      const chars = new Set(); for (const q of [h, ...G.npcs]) if (q?.rig?.root) chars.add(q.rig.root);
      const isChar = (o) => { for (let p = o; p; p = p.parent) if (chars.has(p)) return true; return false; };
      const sc = list.filter((o) => !isChar(o));
      for (let i = 1; i <= 7; i++) { const t = i / 8; rc.setFromCamera(new THREE.Vector2(pa.x + (pb.x - pa.x) * t, pa.y + (pb.y - pa.y) * t), cam); rc.near = 0.1; rc.far = dmin - 0.4; if (rc.intersectObjects(sc, false).length) k++; }
      // and in the world: the straight line between their heads through scenery
      rc.set(a, b.clone().sub(a).normalize()); rc.near = 0.3; rc.far = a.distanceTo(b) - 0.3; const w = rc.intersectObjects(sc, false)[0];
      return { screen: k, world: w ? (w.object.name || w.object.type) + '@' + w.distance.toFixed(1) : '' };
    };
  });
  const out = [];
  for (let b = 0; b < 9; b++) {
    const r = await ev(async (b) => {
      const G = game, h = G.hero, n = G.npcs.find((q) => q.def.id === 'odile');
      if (!n?.present) return { err: 'absent' };
      let x, z;
      if (b === 8) { x = -110.7; z = 33.8; } else { const a = (n.angle ?? 0) + [0, 0.79, -0.79, 1.57, -1.57, 2.36, -2.36, 3.14][b]; x = n.pos.x + Math.sin(a) * 1.5; z = n.pos.z + Math.cos(a) * 1.5; }
      const y = G.physics.groundAt(x, z, n.pos.y + 2);
      if (b < 8 && G.physics.blockedAt?.(x, z, y + 0.3, 0.3)) return { b, err: 'blocked' };
      h.pos.set(x, y, z); h.onGround = true; h.vy = 0; h.angle = Math.atan2(n.pos.x - x, n.pos.z - z);
      G.camRig.tk = null; if (G.camRig.ch) G.camRig.ch.init = false; G.camRig.snap?.();
      for (let i = 0; i < (b === 8 ? 30 : 8); i++) G.step(1 / 30);
      if (b < 8 && Math.hypot(h.pos.x - x, h.pos.z - z) > 0.15) return { b, err: 'moved' };
      G.revealForce = true; const it = G.findInteractable(); if (!(it?.kind === 'npc' && it.npc === n)) return { b, err: 'E picks ' + (it?.npc?.def?.id || it?.kind) };
      window.__to = n; const l0 = __lines; G.tryInteract(); for (let i = 0; i < 30 && __lines === l0; i++) G.step(1 / 30);
      if (__lines === l0) return { b, err: 'no talk' };
      window.__dres = [];
      return { b, at: [+h.pos.x.toFixed(2), +h.pos.z.toFixed(2)] };
    }, b);
    // (the look at 1.2 s, its picture, then at 3.5 s; the talk closed)
    if (!r.err) {
      for (const T of [36, 69]) {
        await ev((T) => { const G = game, n = G.npcs.find((q) => q.def.id === 'odile'); for (let i = 0; i < T && G.state === 'dialog'; i++) G.step(1 / 30); const L = __look(); __dres.push({ tw: L.cut.length >= 2 || !L.inFrame, sp: !!(L.spk && (!L.spk.inFrame || L.spk.cut)), ...__between(n), d: L.spk?.d, shot: L.shot }); game.frame?.(1 / 60, true); game.renderer.render(); }, T);
        if (T === 36) await page.screenshot({ path: path.join(CAP, `D-${mode}-b${b}.jpg`), type: 'jpeg', quality: 70 });
      }
      r.res = await ev(() => { const G = game; for (let i = 0; i < 900 && G.state !== 'play'; i++) { if (G.state === 'dialog' && i % 12 === 0) G.input.taps.add('KeyE'); G.step(1 / 30); } return __dres; });
    }
    out.push(r);
    log(`D ${mode} bearing ${b}: ${JSON.stringify(r)}`);
  }
  // the logged spot again, its picture at 1.2 s
  await browser.close();
  const talks = out.filter((r) => r.res), sum = { talks: talks.length, twFail: talks.filter((r) => r.res.some((q) => q.tw)).length, spFail: talks.filter((r) => r.res.some((q) => q.sp)).length, between: talks.filter((r) => r.res.some((q) => q.screen >= 3)).map((r) => r.b), world: talks.filter((r) => r.res.some((q) => q.world)).map((r) => r.b) };
  log(`MEASURE D ${mode}: ${JSON.stringify(sum)}`);
  return sum;
}

for (const mode of MODES) {
  RES[mode] = {};
  if (PARTS.includes('A')) RES[mode].A = await partA(mode);
  if (PARTS.includes('B')) RES[mode].B = await partB(mode);
  if (PARTS.includes('C')) RES[mode].C = await partC(mode);
  if (PARTS.includes('D')) RES[mode].D = await partD(mode);
}
fs.writeFileSync(path.join(CAP, '../result.json'), JSON.stringify(RES, null, 1));
if (RES.new?.A && RES.old?.A) {
  const N = RES.new.A, O = RES.old.A, j = JSON.stringify({ new: N, old: O });
  check("A: the owner's pass (out from the galleries, facing the canal): hidden while he stands at most a fifth as often as before", N.stand296 * 5 <= O.stand296, j);
  check('A: both passes: hidden while he stands at most a third as often as before, and never as long at a time', N.stand * 3 <= O.stand && N.longest < O.longest, j);
  check('A: the camera never comes within 2.5 m of his pivot', N.close === 0, j);
  // (not judged, the open residual: stopped just out from under the galleries, the view leaves the spot over his head for
  //  one along the walkway in about 0.25 s, the game's own over-head release; the worst step and turn a frame, new vs old)
  log(`A residual (not judged): step ${O.step} -> ${N.step} m/frame, turn ${O.turn} -> ${N.turn} deg/frame (30 Hz steps)`);
} else if (RES.new?.A) log('A (new only, not judged): ' + JSON.stringify(RES.new.A));
if (RES.new?.B && RES.old?.B) { const N = RES.new.B, O = RES.old.B, j = JSON.stringify({ new: N, old: O }); check('B: the Hamalayi spots: Twinsen hidden no more often than before', N.hallHid <= O.hallHid && N.spotsHid <= O.spotsHid, j); check('B: the Hamalayi spots: never hidden', N.hallHid === 0 && N.spotsHid === 0, j); }
if (RES.new?.D) { const N = RES.new.D, j = JSON.stringify(RES); check("D: Odile's talks measured", N.talks >= 3, j); check("D: Odile's talks: both of them seen and in the frame", N.twFail === 0 && N.spFail === 0, j); }
if (RES.new?.C) { check('C: residents\' talks measured', RES.new.C.lines >= 20, JSON.stringify(RES.new.C)); check('C: Twinsen seen and in the frame on every resident line', RES.new.C.twFail === 0, JSON.stringify(RES.new.C)); check('C: the speaker seen and in the frame on every resident line', RES.new.C.spFail === 0, JSON.stringify(RES.new.C)); }
done();
