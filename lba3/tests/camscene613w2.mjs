// CAMSCENE-613 wave 2 (owner's rule J, docs/lba-maturity/PUZZLE-CLARITY.he.md: in every scene and conversation the
// camera shows Twinsen AND the speaker; nothing hides them; never Twinsen only as the see-through silhouette). The wave-1
// probe (tests/camscene613w1.mjs: its judge, its line loop, its room rounds) over chapters 7-18 (story/index.js NUMBER).
// Staged: chapters 7, 8, 9, 14, 15, 16 load the base campaign's fixtures (tests/fixtures/campaign); chapters 10-13 (the
// expanded campaign: Borrowed Time, Ballastra, the Balance House, the survey) and 17-18 (the embassy's council, the
// verdict's celebration) are staged from a new game with the flags their own suites use (tests/exp-survey.mjs,
// tests/ch17council.mjs, tests/ch18fest.mjs), saved, and loaded by Continue as the fixtures are.
// For each story person present, Twinsen 1.5 m in front of them (or, where that spot is in something, he is pushed off
// it or the key would pick someone else, the first free bearing round them: `bear`, rad) talks by the interact key; every line of the chain (to
// MAXL) is held 1.2 s and 3.5 s and judged: rays from the lens to his chest and head and to the speaker's head against
// every drawn opaque mesh that is nobody's; both in the frame. Twinsen hidden: both his rays cut.
// PART=old|new|both (old: ?camscene613w2=old, the wave-2 camera changes off); CH=7,11 (some chapters only).
// Captures: captures/camscene613w2/raw/<tag>-c<ch>-<n>.jpg (not committed). Automated runtime only (SwiftShader).
import { launch, open, checker } from './lib/boot.mjs';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const { check, done } = checker({ info: 'always' });
const HERE = path.dirname(fileURLToPath(import.meta.url));
const CAP = path.join(HERE, '../captures/camscene613w2/raw');
const PART = process.env.PART || 'both';
const MAXL = +process.env.MAXL || 4, MAXN = +process.env.MAXN || 7;
const fx = (f) => JSON.parse(fs.readFileSync(path.join(HERE, 'fixtures/campaign', f + '.save.json'), 'utf8')).origins.flatMap((o) => o.localStorage).find((kv) => kv.name === 'lba3_save_v1').value;
// (the flags the expanded campaign's suites stage with: tests/exp-survey.mjs; the epilogue's: tests/ch17council.mjs, tests/ch18fest.mjs)
const B = { prologueDone: true, intro: true, c1_started: true, c1_water: true, c1_done: true, c1_plan: true, c2_shield: true, c2_mill_north: true, c2_mill_east: true, c2_mill_south: true,
  c5_dallanOK: true, c5_relief: true, c5_vent: true, c6_up: true, c6_sword: true, c6_trip2: true, c6_thawed: true, c7_vent: true, c8_home: true, c8_gilbert: true, c8_mira: true, c8_fort: true, c8_depot: true, c8_pippa: true, c8_zoeDone: true, c8_done: true,
  c9_started: true, c9_form: true, c9_nara: true, c9_oku: true, c9_clerk: true, c9_heard: true, c9_plans: true, c9_vote: true, ml_2: true, ml_3: true,
  cn_v: 1, cn_closed: true, cn_kell: true, cn_log: true, cn_stop: true, cn_isoGot: true, cn_isoA: true, cn_isoB: true, cn_iso: true, cn_lane: true };
const TH = { og_started: true, og_home: true, og_arrived: true, og_room: true, og_bleed: 3, og_steady: true, og_thanks: true, th_zoeGo: true, th_met: true, th_reg: true, th_cA: true, th_cC: true, th_cB: 2, th_b7: true,
  th_zoeDone: true, th_fitted: true, th_band: 3, th_set: true, th_push: true, th_lever: true, th_vesk: true, th_done: true };
const BL = { bl_cw: 1, bl_g1: 2, bl_g2: 1, bl_g3: 0, bl_silt: 3 }; for (const k of 'started arrived quHail quWeighed sign tessa1 crank hobb released n1 tessa2 seenArches maHail wenna1 gaugeU gaugeL gauges tapSeen tapShut bypassSeen bypass n2 n2seen float rafts2 plan compare chain chainSeen pawlSeen pawl spill dunn n3'.split(' ')) BL['bl_' + k] = true;
const BH = { bh_band0: 2, bh_band1: 1, bh_band2: 0 }; for (const k of 'started go fen1 book bench oren crates def fig rig1 test done'.split(' ')) BH['bh_' + k] = true;
const EP = { prologueDone: true, intro: true, chapter: 16, chapterKey: 'home',
  c1_started: true, c1_done: true, c1_water: true, c1_radio: true, c1_veskGone: true, c1_plan: true, c2_shield: true, c2_veskDown: true,
  c4_pump: true, c4_notebook: true, c4_carving: true, c5_planned: true, c5_vent: true, c5_glider: true, c6_trip1: true, c6_trip2: true, c6_up: true, c7_vent: true,
  c8_home: true, c8_gilbert: true, c8_pippa: true, c8_farmer1: true, c8_farmer2: true, c8_farmer3: true, c8_zoeDone: true, c8_vesk: true, c9_heard: true, c9_dallan: true, c9_vote: true,
  c10_started: true, c10_okuAsk: true, c10_miraAsk: true, c10_pim: true, c10_mill: true, c10_valves: true, c10_light: true, c10_bore: true, c10_dome: true, c10_done: true,
  c3_turned: true, c3_done: true, c3_veskHelped: false, ep_dinner: true, ep_free: true, c17_flare: true, c17_morning: true, c17_letter: true, c17_arrived: true };
const C17 = { c17_council_open: true, c17_cat: 6 };
const C18 = { ...C17, c17_h1: true, c17_hv: 2, c17_h3: true, c17_heat: 4, c17_heat_done: true, c17_heat_told: true,
  c17_wl_intro: true, c17_wl_t: 13, c17_wl_done: true, c17_wl_by: 'isolt', c17_st_heard: true, c17_st_pick: 'a', c17_st_done: true,
  c17_ev_mw: true, c17_ev_card: true, c17_ev_bk: 7, c17_ev_halfA: true, c17_ev_halfB: true, c17_ev_route: 'order', c17_ev_press: true, c17_ev_solved: true, c17_ev_file: true, p68_hq_open: true, p68_sent: true, p68_met: true, p68_shelter: true, p68_told: true,
  c17_done: true, c18_on: true, c18_open: true, c18_t: 7, c18_drill: 'guard', c18_paid: 'zoe', c18_file: 'all', c18_plea: 'accuse', c18_verdict: 'prison', c18_done: true };
// [chapter, fixture] or [chapter, staged: { key, flags, room, at }]
const ALL = [[1, 'base-01'], [7, 'base-10'], [8, 'base-11'], [9, 'base-12'],
  [10, { key: 'throttle', flags: { ...B, exp: 1, og_started: true, og_home: true, og_arrived: true }, at: { x: -42, z: 8 } }],
  [11, { key: 'ballastra', flags: { ...B, ...TH, exp: 1, bl_started: true, bl_arrived: true }, room: 'ballastra' }],
  [12, { key: 'balances', flags: { ...B, ...TH, ...BL, exp: 1, bh_started: true }, room: 'bl_house' }],
  [13, { key: 'survey', flags: { ...B, ...TH, ...BL, ...BH, exp: 1, wk_started: true }, room: 'bl_gardens' }],
  [14, 'base-13'], [15, 'base-14'], [16, 'base-15'],
  [17, { key: 'home', flags: { ...EP, ...C17 }, room: 'p68_embassy', p68: true }],
  [18, { key: 'home', flags: { ...EP, ...C18 }, room: 'p68_embassy', p68: true }]];
const FIX = ALL.filter(([c]) => (process.env.CH ? process.env.CH.split(',').includes(String(c)) : c >= 7));   // (chapter 1: Odile's booth, wave 1's open case, by CH=1 only)
// a staged chapter's save: a new game, the flags, the place, saved (once for both parts)
async function stagedSave(S) {
  const { browser, page } = await launch({ width: 960, height: 540 });
  const ev = (f, a) => page.evaluate(f, a);
  await page.context().addInitScript(() => { window.LBA_EN_ONLY = true; });
  await open(page, '?nocine');
  await page.click('[data-act="new"]');
  if (await ev(() => game.screen === 'confirmnew')) await page.click('#confirmnew [data-act="newyes"]');
  await page.waitForFunction(() => game.state === 'play' || game.state === 'dialog', null, { timeout: 600000 });
  const v = await ev(async (S) => {
    const G = game; G.testFreeze = true; P.settle();
    if (S.key === 'home') for (const k of Object.keys(G.flags)) if (/^(c17_|c18|p68_)/.test(k)) delete G.flags[k];
    const i = G.story.chapters.findIndex((c) => c.key === S.key);
    Object.assign(G.flags, S.flags, { chapter: i, chapterKey: S.key }); if (S.flags.exp) delete G.flags.exp_base;
    G.hero.hasBall = true; G.hero.hasSword = true;
    G.story.applyFlags?.();
    if (S.p68) { G.regions.ensure('p68', 'camscene'); for (let k = 0; k < 600 && !G.regions.built('p68'); k++) await new Promise((r) => setTimeout(r, 200)); }
    if (S.room) G.enterRoom(S.room, null, true, true); else G.exitRoom({ x: S.at.x, z: S.at.z, a: 0 }, true, true);
    for (let k = 0; k < 20; k++) G.step(0.05);
    P.settle(); G.save(false);
    return localStorage.getItem('lba3_save_v1');
  }, S);
  await browser.close();
  return v;
}
fs.mkdirSync(CAP, { recursive: true });
let DONE = new Set();

async function chapter(q, tag, ch, save) {
  const { browser, page } = await launch({ width: 960, height: 540 });
  const ev = (f, a) => page.evaluate(f, a);
  await page.context().addInitScript(([b, at]) => { window.LBA_EN_ONLY = true; window.__allb = b; window.__at = at; }, [!!process.env.ALLB, process.env.AT ? process.env.AT.split(',').map(Number) : null]);
  await open(page, q);
  await ev((v) => localStorage.setItem('lba3_save_v1', v), save);
  const load = await ev(async () => {
    const G = game; G.testFreeze = false; G.startContinue(); const t0 = performance.now();
    while ((G._loadingAreas || G.state !== 'play' || G.trans) && performance.now() - t0 < 300000) { await new Promise((r) => setTimeout(r, 100)); if (G.state === 'dialog' && !G._loadingAreas && !G.trans) G.input.taps.add('KeyE'); }
    G.testFreeze = true; P.settle();
    return { state: G.state, room: G.room?.id ?? 'outdoor', key: G.flags.chapterKey, cam: G.camRig.mode };
  });
  // (ROOM=id: that room first, for a case the room rounds reached by chance)
  if (process.env.ROOM) await ev(async (id) => { const G = game; G.enterRoom(id, null, true); G.testFreeze = false; const t0 = performance.now();
    while ((G._loadingAreas || G.state !== 'play' || G.trans || G.room?.id !== id) && performance.now() - t0 < 120000) { await new Promise((r) => setTimeout(r, 100)); if (G.state === 'dialog') G.input.taps.add('KeyE'); }
    G.testFreeze = true; P.settle(); G.step(0.5); }, process.env.ROOM);
  // the judge (camscene613.mjs's), the line counter, the cast
  await ev((d) => { window.__done = new Set(d); }, [...DONE]);
  const cast0 = await ev(async (who) => {
    const THREE = await import('three'), V = THREE.Vector3, G = game, h = G.hero, cam = G.camera, ray = new THREE.Raycaster();
    const vis = (o) => { for (let p = o; p; p = p.parent) if (!p.visible) return false; return true; };
    const r2 = (v) => [v.x, v.y, v.z].map((x) => +(+x).toFixed(2));
    window.__lines = 0; window.__text = '';
    if (G.camRig._isoClear) { const f0 = G.camRig._isoClear.bind(G.camRig); window.__isoMs = []; G.camRig._isoClear = (...x) => { const t = performance.now(); const r = f0(...x); __isoMs.push(performance.now() - t); return r; }; }   // (wave 2: the room talk's ray test, timed)
    const fl = G.faceLine.bind(G); G.faceLine = (t) => { __lines++; __text = String(t).slice(0, 70); return fl(t); };
    window.__look = () => {
      const chars = new Set(); for (const a of [h, ...G.npcs, ...(G.enemies || [])]) if (a?.rig?.root) chars.add(a.rig.root);
      const isChar = (o) => { for (let p = o; p; p = p.parent) if (chars.has(p)) return true; return false; };
      const meshes = []; G.scene.traverse((o) => { if ((o.isMesh || o.isInstancedMesh || o.isBatchedMesh) && !isChar(o) && !o.isSprite) { const m = Array.isArray(o.material) ? o.material[0] : o.material; if (m && !m.transparent && m.opacity !== 0 && m.colorWrite !== false && vis(o)) meshes.push(o); } });
      cam.updateMatrixWorld();
      const line = (p) => { const d = p.clone().sub(cam.position), L = d.length(); ray.set(cam.position, d.normalize()); ray.near = Math.max(0.12, cam.near); ray.far = L - 0.3; const x = ray.intersectObjects(meshes, false)[0]; return x ? (x.object.name || x.object.parent?.name || x.object.type) + '@' + x.distance.toFixed(1) : ''; };
      const inF = (p) => { const c = p.clone().project(cam); return Math.abs(c.x) <= 0.95 && Math.abs(c.y) <= 0.95 && c.z < 1; };
      const chest = new V(h.pos.x, h.pos.y + 1.0, h.pos.z), head = new V(h.pos.x, h.pos.y + 1.5, h.pos.z);
      const s = G.speaker, sp = s && s !== h && s.pos ? s : (window.__to?.present ? __to : null);   // (a line of his, or a voice with no body: the one he talks to)
      const sh = sp ? (sp.rig?.j?.head ? sp.rig.j.head.getWorldPosition(new V()) : new V(sp.pos.x, sp.pos.y + 1.5, sp.pos.z)) : null;
      const dA = (a, b) => { let d = (a - b) % (2 * Math.PI); if (d > Math.PI) d -= 2 * Math.PI; if (d < -Math.PI) d += 2 * Math.PI; return Math.abs(d); };
      const face = sp ? +(dA(sp.angle, Math.atan2(h.pos.x - sp.pos.x, h.pos.z - sp.pos.z)) * 180 / Math.PI).toFixed(0) : null;
      const heroFace = sp ? +(dA(h.angle, Math.atan2(sp.pos.x - h.pos.x, sp.pos.z - h.pos.z)) * 180 / Math.PI).toFixed(0) : null;
      return { st: G.state, sp: s === h ? 'hero' : s ? (s.def?.id ?? '?') : 'voice', to: sp?.def?.id ?? null, text: __text, cut: [line(chest), line(head)].filter(Boolean), inFrame: inF(chest) || inF(head),
        spk: sp ? { inFrame: inF(sh), cut: line(sh), d: +Math.hypot(sp.pos.x - h.pos.x, sp.pos.z - h.pos.z).toFixed(1), face } : null, heroFace,
        room: G.room?.id ?? 'out', shot: (() => { const S = G.camRig.tk; return S?.shot ? { fav: S.fav === h.pos ? 'hero' : S.fav ? 'npc' : null, why: S.shot.why ?? null, k: +S.k.toFixed(2) } : null; })(), up: +(cam.position.y - h.pos.y).toFixed(2), cam: r2(cam.position), hero: r2(h.pos), cine: !!(G.cutscene || G.cine) };
    };
    const WHO = who ? who.split(',') : null, ALLB = !!window.__allb;
    window.__gather = () => {
    const R = G.regions, same = (n) => (!R || R.sceneOf(n.pos.x, n.pos.z) === R.sceneOf(h.pos.x, h.pos.z)) && (!G.room || Math.hypot(n.pos.x - h.pos.x, n.pos.z - h.pos.z) < 40);
    const list = G.npcs.filter((n) => n.present && !n.ambient && !n.def?.noTalk && n.def.id !== 'pippa' && !G.story.shops?.sells?.(n) && n.rig?.root?.visible && n.pos && same(n) && Math.hypot(n.pos.x - h.pos.x, n.pos.z - h.pos.z) < 160);
    const old = window.__done || new Set(), dd = (n) => Math.hypot(n.pos.x - h.pos.x, n.pos.z - h.pos.z) + (old.has(n.def.id) ? 1e4 : 0) + (/^(sphero\d|joe|cs_corla|nell|gleb|zoe|arthur)$/.test(n.def.id) ? 500 : 0);
    list.sort((a, b) => dd(a) - dd(b));
    if (WHO) list.splice(0, list.length, ...list.filter((n) => WHO.includes(n.def.id)));   // (WHO=id,id: those people only)
    window.__cast = list;
    // (ALLB=1: each person from each of the 8 bearings round them, not only the first free one)
    window.__bearOf = null;
    if (ALLB) { const L2 = list.flatMap((n) => [0, 1, 2, 3, 4, 5, 6, 7].map(() => n)); window.__bearOf = L2.map((n, i) => i % 8); list.splice(0, list.length, ...L2); window.__cast = list; return list.map((n, i) => n.def.id + '#' + (i % 8)); }
    return list.map((n) => n.def.id);
    };
    return __gather();
  }, process.env.WHO || "");
  const out = [], seenIds = new Set();
  let cast = cast0, rounds = 0;
  for (;;) {
  for (let k = 0, did = 0; k < cast.length && did < MAXN; k++) {
    if (seenIds.has(cast[k])) continue;
    seenIds.add(cast[k]); did++;
    const start = await ev((k) => {
      const G = game, h = G.hero, n = __cast[k];
      if (!n?.present || G.state !== 'play') return { id: n?.def?.id, err: 'gone/' + G.state };
      // (wave 2: in front first; a spot in something (a pillar, a wall) or one he is pushed off, or one from which the
      //  interact key picks someone else, is not where a player could stand to talk: the next bearing round them)
      let pick = null, why = '';
      const BEARS = [0, 0.79, -0.79, 1.57, -1.57, 2.36, -2.36, 3.14];
      // (AT=x,z: the spot a run logged, tried first as it is, for a case the free-spot staging no longer reaches)
      if (window.__at && !window.__atDone) {
        window.__atDone = true; const [x, z] = window.__at;
        h.pos.set(x, G.room ? n.pos.y : G.physics.groundAt(x, z, n.pos.y + 2), z); h.onGround = true; h.vy = 0; h.angle = Math.atan2(n.pos.x - x, n.pos.z - z);
        G.camRig.tk = null; if (G.camRig.lba) G.camRig.lba.init = false; if (G.camRig.ch) G.camRig.ch.init = false; G.camRig.snap?.();
        for (let i = 0; i < 30; i++) G.step(1 / 30);
        G.revealForce = true; const it = G.findInteractable(); if (it?.kind === 'npc' && it.npc === n) pick = 'at'; else why += 'A(' + (it?.npc?.def?.id || it?.kind) + ')';
      }
      for (const db of pick === 'at' ? [] : window.__bearOf ? [BEARS[window.__bearOf[k]]] : BEARS) {
        const a = (n.angle ?? 0) + db; const x = n.pos.x + Math.sin(a) * 1.5, z = n.pos.z + Math.cos(a) * 1.5;
        let y = G.room ? n.pos.y : G.physics.groundAt(x, z, n.pos.y + 2); if (!isFinite(y) || Math.abs(y - n.pos.y) > 1.2) y = n.pos.y;
        if (G.physics.blockedAt?.(x, z, y + 0.3, 0.3)) { why += 'b'; continue; }
        h.pos.set(x, y, z); h.onGround = true; h.vy = 0; h.angle = Math.atan2(n.pos.x - x, n.pos.z - z);
        G.camRig.tk = null; if (G.camRig.lba) G.camRig.lba.init = false; if (G.camRig.ch) G.camRig.ch.init = false; G.camRig.snap?.();
        for (let i = 0; i < 30; i++) G.step(1 / 30);
        if (Math.hypot(h.pos.x - x, h.pos.z - z) > 0.15) { why += 'm'; continue; }
        G.revealForce = true;
        const it = G.findInteractable(); if (!(it?.kind === 'npc' && it.npc === n)) { why += 'p'; continue; }
        pick = db; break;
      }
      window.__to = n;
      if (pick == null) return { id: n.def.id, err: 'no free spot ' + why };
      const l0 = __lines; G.tryInteract();
      for (let i = 0; i < 30 && __lines === l0; i++) G.step(1 / 30);
      return { id: n.def.id, ok: __lines > l0, st: G.state, bear: pick };
    }, k);
    if (start.ok) DONE.add(start.id);
    if (!start.ok) { out.push({ id: start.id, skip: start.err || start.st }); continue; }
    for (let li = 0; li < MAXL; li++) {
      const m = await ev(() => { for (let i = 0; i < 36; i++) game.step(1 / 30); game.frame?.(1 / 60, true); game.renderer.render(); return __look(); });
      const file = `${tag}-c${ch}-${String(out.length).padStart(2, '0')}.jpg`;
      await page.screenshot({ path: path.join(CAP, file), type: 'jpeg', quality: 70 });
      // (and again 3.5 s into the line: a new-speaker cut or the look a moment in can change the shot after 1.2 s)
      const late = await ev(() => { let i = 0; for (; i < 69 && game.state === 'dialog'; i++) game.step(1 / 30); return i === 69 ? __look() : null; });
      out.push({ who: start.id, ch, file, bear: start.bear, ...m, late });
      // answer; the next line (or play)
      const nxt = await ev(() => {
        const G = game, l0 = __lines;
        for (let i = 0; i < 600 && __lines === l0; i++) { if (G.state === 'dialog' && i % 12 === 0) G.input.taps.add('KeyE'); if (G.state === 'play' && i > 20) break; G.step(1 / 30); }
        return { more: __lines !== l0 && G.state === 'dialog', st: G.state };
      });
      if (!nxt.more) break;
    }
    // the rest of the chain answered, back to play
    await ev(() => { const G = game; for (let i = 0; i < 900 && G.state !== 'play'; i++) { if (G.state === 'dialog' && i % 12 === 0) G.input.taps.add('KeyE'); G.step(1 / 30); } if (G.state !== 'play') G.setState('play'); if (G.screen) G.hideScreens?.(); });   // (wave 2: a menu a chain left open — the spaceship's — closed: it covered the next talk)
  }
  // (a chapter that starts in a room: its people out of doors too; then up to two rooms indoors that hold story people)
  rounds++;
  if (rounds === 1 && !(await ev(() => !!game.room && !game.room.outdoor))) rounds++;
  if (rounds > 3) break;
  cast = await ev(async (rounds) => {
    const G = game, R = G.regions;
    if (rounds >= 2) {
      const rooms = [...new Set(G.npcs.filter((n) => n.present && !n.ambient && n.pos && !__done.has(n.def.id)).map((n) => R.sceneOf(n.pos.x, n.pos.z)))].filter((id) => G.rooms[id] && !G.rooms[id].outdoor && id !== G.room?.id);
      const id = rooms[0]; if (!id) return [];
      G.enterRoom(id, null, true); G.testFreeze = false; const t0 = performance.now();
      while ((G._loadingAreas || G.state !== 'play' || G.trans || G.room?.id !== id) && performance.now() - t0 < 120000) { await new Promise((r) => setTimeout(r, 100)); if (G.state === 'dialog') G.input.taps.add('KeyE'); }
      G.testFreeze = true; P.settle(); G.step(0.5);
      return G.room?.id === id ? __gather() : [];
    }
    const z = G.npcs.find((n) => n.def.id === 'zoe' && n.present) || G.npcs.find((n) => n.present && !n.ambient); G.exitRoom({ x: z.pos.x + 2, z: z.pos.z + 2 }, true); G.testFreeze = false; const t0 = performance.now();
    while ((G._loadingAreas || G.state !== 'play' || G.trans || G.room) && performance.now() - t0 < 120000) { await new Promise((r) => setTimeout(r, 100)); if (G.state === 'dialog') G.input.taps.add('KeyE'); }
    G.testFreeze = true; P.settle(); G.step(0.5);
    return __gather();
  }, rounds);
  await ev((d) => { window.__done = new Set(d); }, [...DONE]);
  }
  const iso = await ev(() => { const a = (window.__isoMs || []).slice().sort((x, y) => x - y); return a.length ? { n: a.length, med: +a[a.length >> 1].toFixed(2), max: +a[a.length - 1].toFixed(2) } : null; });
  if (iso) console.log(`  room talk ray test (_isoClear) ms: ${JSON.stringify(iso)}`);
  await browser.close();
  return { load, cast: cast === cast0 ? cast0 : cast0.concat(cast), out };
}

const bad0 = (s) => !!(s.cut.length >= 2 || !s.inFrame), bad = (s) => bad0(s) || (!!s.late && bad0(s.late)), part = (s) => s.cut.length === 1;
const spBad0 = (s) => !!(s.spk && (!s.spk.inFrame || s.spk.cut)), spBad = (s) => spBad0(s) || (!!s.late && spBad0(s.late));
const sum = {};
const SAVES = {};
for (const [ch, f] of FIX) SAVES[ch] = typeof f === 'string' ? fx(f) : await stagedSave(f);
for (const [q, tag] of [['?camscene613w2=old', 'old'], ['', 'new']]) {
  if (PART !== tag && PART !== 'both') continue;
  const all = []; DONE = new Set();
  for (const [ch, f] of FIX) {
    const r = await chapter(q, tag, ch, SAVES[ch]);
    console.log(`${tag} ch${ch} ${typeof f === 'string' ? f : 'staged ' + f.key}: ${JSON.stringify(r.load)} cast ${r.cast.join(',')}`);
    for (const s of r.out) {
      if (s.skip) { console.log(`  ${s.id}: no talk (${s.skip})`); continue; }
      all.push(s);
      console.log(`  ${bad(s) || spBad(s) ? 'FAIL' : 'ok  '} ${s.file} ${s.who}>${s.sp}${s.to && s.to !== s.sp ? '(to ' + s.to + ')' : ''} [${s.room}] tw:${bad(s) ? (s.inFrame ? 'hidden ' + s.cut.join('|') : 'out') : part(s) ? 'partly ' + s.cut[0] : 'seen'} sp:${s.spk ? (spBad(s) ? (s.spk.inFrame ? 'hidden ' + s.spk.cut : 'out') : 'seen') + ' ' + s.spk.d + 'm face ' + s.spk.face + ' hero ' + s.heroFace : '-'} up ${s.up} ${JSON.stringify(s.shot)}${s.late ? ' late:' + (bad0(s.late) ? 'TW-HIDDEN ' : '') + (spBad0(s.late) ? 'SP-HIDDEN ' + s.late.spk?.cut : 'ok') : ''} "${s.text}"`);
    }
  }
  const twPart = all.filter(part), twFail = all.filter(bad), spFail = all.filter(spBad), faceFail = all.filter((s) => s.spk && s.spk.d < 4 && (s.spk.face > 60 || s.heroFace > 60));
  sum[tag] = { lines: all.length, twFail: twFail.length, twPart: twPart.length, spFail: spFail.length, faceFail: faceFail.length, files: [...new Set([...twFail, ...spFail].map((s) => s.file))] };
  fs.writeFileSync(path.join(CAP, `../${tag}.json`), JSON.stringify(all, null, 1));
  console.log(`MEASURE ${tag}: ${all.length} lines; Twinsen hidden/out ${twFail.length} (one of chest/head cut: ${twPart.length}); speaker hidden/out ${spFail.length}; speaker or Twinsen turned away (>60 deg, within 4 m) ${faceFail.length}; ${JSON.stringify(sum[tag].files)}`);
}
if (sum.new) {
  check('new: lines measured (chapters 7-18)', sum.new.lines >= 20, String(sum.new.lines));
  check('new: Twinsen seen and in the frame on every line', sum.new.twFail === 0, JSON.stringify(sum.new));
  check('new: the speaker seen and in the frame on every line', sum.new.spFail === 0, JSON.stringify(sum.new));
}
done();
