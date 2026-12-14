// HEAD-SPREAD (registry 357, the owner's note "heads go inside things", rows 307, 323, 212): the work stops HEAD-613 left
// open, and the placement paths that never passed walkers.js setRound (story marks, cast rounds, the islands' and the
// Hamalayi's indoor people). For each named case: the person posed at the stop the game gives them, as tests/gar613.mjs
// sweeps it (its own rig, the work pose from its start, the head's points against what is drawn: tests/lib/headclip.js),
// once with ?headspread=old and once without. Checks (the new run): the head held in (from 1 s into the pose) at most
// CLIP m; the deepest frame no deeper than old; the working hand no farther off than old (+0.5 cm) or within 5 cm; the
// pose not stood down; the stop still within its reach of where old had it (moved at most MOVE m: the purpose readable).
// Env: CASES=<regexp on who@stop> (default all); OLD=0 skips the old run (no compare); SEARCH=who@stop[,…]: for those
// cases a wider search of the least stop change (back 0-0.9 m, aside ±0.6 m, turned ±0.6 rad) that takes the head out,
// printed, smallest deepest-frame first (a look, not a check); SHOTS=dir: a picture of each case (old and new, from above
// and to one side, walls left in), for captures/head-spread/sheet.jpg (tools: tests/head-spread-sheet.py).
// SERVE=1 / GAME_URL as the other suites. One browser at a time. Evidence: automated runtime only (SwiftShader).
import { launch, open, menu, checker } from './lib/boot.mjs';
import { fileURLToPath } from 'node:url';
import fs from 'node:fs';
import path from 'node:path';
const { check, done } = checker({ info: 'always' });
const CLIP = 0.02, MOVE = 0.75;
const SHOTS = process.env.SHOTS; if (SHOTS) fs.mkdirSync(SHOTS, { recursive: true });
const lib = (f) => fileURLToPath(new URL('./lib/' + f, import.meta.url));
// state: no-air's chapter states (tests/no-air.mjs STATES, by index); areas built for it
const CASES = [
  // Citadel, Mr Bazoo's shop (state 0: the dry town; 2: the water back, his packing)
  { k: 'mrbazoo@baz_back', st: 0, areas: ['bazoo'] },
  { k: 'mrbazoo@baz_goods', st: 0, areas: ['bazoo'] },
  { k: 'mrbazoo@baz_pack', st: 0, areas: ['bazoo'] },
  { k: 'mrbazoo@baz_crates', st: 0, areas: ['bazoo'] },
  // Citadel, the ticket office: the way in (held already 0 since HEAD-613; the deepest frame is the note)
  { k: 'rollo@rollo_ask', st: 0, areas: ['ticket'], peak: true },
  // the Orchard's press house: Zett's round between the barrels (t0, tinker) and the crates (t1, reach): story/isleslife.js
  { k: 'il_zett@t0', st: 5, areas: ['isle_orchard', 'ih_orchard_4_28'] },
  { k: 'il_zett@t1', st: 5, areas: ['isle_orchard', 'ih_orchard_4_28'] },
  // the Platform: Delve at the mine's face
  { k: 'pf_miner2@m2_mine', st: 5, areas: ['isle_platform'] },
  // Mosquibee's meadow: the hive keeper and her two tenders at the great hive and the beds
  { k: 'mb_bzzra@bz_great', st: 5, areas: ['isle_mosquibee'] },
  { k: 'mb_bzzra@bz_hive', st: 5, areas: ['isle_mosquibee'] },
  { k: 'mb_tend1@t1_hive', st: 5, areas: ['isle_mosquibee'] },
  { k: 'mb_tend1@t1_bed', st: 5, areas: ['isle_mosquibee'] },
  { k: 'mb_tend2@t2_hive', st: 5, areas: ['isle_mosquibee'] },
  { k: 'mb_tend2@t2_bed', st: 5, areas: ['isle_mosquibee'] },
  { k: 'mb_tend2@t2_hive2', st: 5, areas: ['isle_mosquibee'] },
  { k: 'mb_flier@fl_stall', st: 5, areas: ['isle_mosquibee'] },
];
const SEL = process.env.CASES ? new RegExp(process.env.CASES) : null;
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
    window.HS = await import('./src/game/head613.js'); window.DIAG = DIAG;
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
      if (n.stops?.length) { for (const s of n.stops) if (!s.seat && !s.door) add(s.id, s.x, s.z, s.a, n.actAnim(s), s.y); return out; }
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
    HS2.pose = (c, shot) => {
      const n = G.npcs.find((x) => x.def.id === c.who), rig = n.rig, len = WORK[c.anim];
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
      let T = null, clip = 0, held = 0, stood = false, what = null, tl = [];
      for (let i = 0; i < frames; i++) {
        rig.root.position.copy(n.pos); rig.root.rotation.y = n.angle;
        rig.play(c.anim); rig.update(dt, 0);
        rig.root.position.copy(n.pos); rig.root.rotation.y = n.angle; rig.root.updateMatrixWorld(true);
        if (rig.anim !== c.anim && i > 20) { stood = true; break; }
        if (!T) T = HC.tris(n, 2.0);
        const k = HC.clip(n, T); tl.push(Math.round(k.d * 100));
        if (i * dt >= 1.0) held = Math.max(held, k.d);
        if (k.d > clip) { clip = k.d; what = k.what?.name; if (window.DIAG && HC.whatObj) { const B = new (G.hero.pos.constructor)(), b0 = new B.constructor(), b1 = new B.constructor(); const o = HC.whatObj; o.geometry.computeBoundingBox(); b0.copy(o.geometry.boundingBox.min).applyMatrix4(o.matrixWorld); b1.copy(o.geometry.boundingBox.max).applyMatrix4(o.matrixWorld); what = `${o.name || o.parent?.name || o.type} [${[b0.x, b0.y, b0.z].map((v) => v.toFixed(2))}]..[${[b1.x, b1.y, b1.z].map((v) => v.toFixed(2))}] inst ${!!o.isInstancedMesh} at ${JSON.stringify(k.at)} f${i}`; } }
      }
      let gap = null;
      if (!stood && c.anim !== 'wipe') { const sides = ['tinker', 'kneelWork', 'potting', 'search', 'use', 'pump', 'pumpGrip'].includes(c.anim) ? ['R', 'L'] : ['R']; gap = Math.max(...sides.map((s) => CT.handGap(n, s, CT.roots(), 0.8).d ?? 0.8)); }
      let url = null;
      if (shot) {
        // (from above and to one side, 3.2 m off at 2.6 m up, looking at the head: the shop's walls stay, the ceiling is
        //  above the camera in most rooms; the hero hidden)
        const V = G.hero.pos.constructor, ry = rig.root.rotation.y, p = rig.root.position, hd = rig.j.head.getWorldPosition(new V());
        const hv = G.hero.rig.root.visible; G.hero.rig.root.visible = false;
        const T2 = HC.tris(n, 4.0); let best = null;
        for (const d of [1.1, -1.1, 0.7, -0.7, 1.6, -1.6, 2.2, -2.2, 0.3, -0.3]) for (const r of [2.6, 2.0, 1.5]) {
          const cp = new V(p.x + Math.sin(ry + d) * r, p.y + 2.3, p.z + Math.cos(ry + d) * r), hid = HC.past(T2, cp, hd) > 0 ? 1 : 0;
          if (!best || hid < best.hid) best = { cp, hid };
          if (!hid) break;
        }
        G.camera.position.copy(best.cp); G.camera.lookAt(hd.x, hd.y - 0.35, hd.z); G.camera.updateMatrixWorld(); G.renderer.render();
        url = document.querySelector('canvas').toDataURL('image/jpeg', 0.88);
        G.hero.rig.root.visible = hv;
      }
      n.pos.set(keep.x, keep.y, keep.z); n.angle = keep.a; rig.root.visible = keep.vis; rig.lodN = keep.lod; rig.noFidget = keep.nf; if (!keep.par) rig.root.parent?.remove(rig.root);
      rig.standFor = null; rig.play('idle'); rig.root.position.copy(n.pos); rig.root.rotation.y = n.angle;
      return { ...c, x: +c.x.toFixed(3), z: +c.z.toFixed(3), a: +(+c.a).toFixed(3), held: +held.toFixed(3), clip: +clip.toFixed(3), what, stood, gap: gap == null ? null : +gap.toFixed(3), tl: tl.join(' '), url };
    };
    HS2.search = (c, o0) => {
      const fx = Math.sin(c.a), fz = Math.cos(c.a), rx = Math.cos(c.a), rz = -Math.sin(c.a), y0 = G.physics.groundAt(c.x, c.z, (c.y ?? 1e9) + 0.4), C = [], ok = [];
      const GR = HS2.grid || { b: [0, 0.1, 0.2, 0.3, 0.45, 0.6, 0.75, 0.9], s: [0, 0.15, -0.15, 0.3, -0.3, 0.45, -0.45, 0.6, -0.6], t: [0, 0.15, -0.15, 0.3, -0.3, 0.45, -0.45, 0.6, -0.6] };
      for (const b of GR.b) for (const sd of GR.s) for (const t of GR.t) if (b || sd || t) C.push({ b, sd, t, cost: Math.abs(b) + Math.abs(sd) + Math.abs(t) * 0.6 });
      C.sort((p, q) => p.cost - q.cost);
      let tried = 0;
      for (const k of C) {
        const x = c.x - fx * k.b + rx * k.sd, z = c.z - fz * k.b + rz * k.sd, y = G.physics.groundAt(x, z, y0 + 0.4);
        if (Math.abs(y - y0) > 0.2 || G.physics.blockedAt(x, z, y, 0.25)) continue;
        if (++tried > (HS2.tries || 160)) break;
        const r = HS2.pose({ ...c, x, z, a: c.a + k.t });
        if (!r.stood && r.held <= 0.02 && (r.gap == null || r.gap <= 0.05 || (o0.gap != null && r.gap <= o0.gap + 0.005))) ok.push({ b: k.b, s: k.sd, t: k.t, held: r.held, clip: r.clip, gap: r.gap });
        if (ok.length >= (HS2.tries ? 40 : 12)) break;
      }
      return { tried, ok: ok.sort((p, q) => p.clip - q.clip || (p.b + Math.abs(p.s) + Math.abs(p.t)) - (q.b + Math.abs(q.s) + Math.abs(q.t))).slice(0, 8) };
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
    const res = await ev(async ([key, flags, list, shots, SEARCH, grid, tries]) => {
      HS2.grid = grid; HS2.tries = tries;
      setChapter(key, flags);
      game.renderer.render();
      const r = [];
      for (const c of list) {
        const [who, stop] = c.k.split('@');
        const n = game.npcs.find((x) => x.def.id === who);
        if (!n) { r.push({ k: c.k, missing: 'no such person' }); continue; }
        // (to the person's scene: an indoor one's room, else where they stand)
        const s0 = HS2.stops(who).find((q) => q.stop === stop) || n.pos;
        const scene = game.regions.sceneOf(s0.x, s0.z);
        HS2.go(scene, s0.x + 2.5, s0.z + 2.5);
        const s = HS2.stops(who).find((q) => q.stop === stop);
        if (!s) { r.push({ k: c.k, missing: 'no such stop now', have: HS2.stops(who).map((q) => q.stop), scene: game.room?.id ?? 'citadel', present: n.present }); continue; }
        if (!game.room || game.room.outdoor) HS2.go(scene, s.x + 3 * Math.sin(s.a + 2.6), s.z + 3 * Math.cos(s.a + 2.6));
        game.renderer.render();
        const o = HS2.pose(s, shots);
        o.k = c.k;
        if (SEARCH.includes(c.k)) o.search = HS2.search(s, o);
        r.push(o);
      }
      return r;
    }, [key, flags, list, !!SHOTS, SEARCH, GRID, +process.env.TRIES || 0]);
    for (const o of res) {
      if (o.url) { fs.writeFileSync(path.join(SHOTS, `${o.k.replace('@', '-')}${old ? '-old' : ''}.jpg`), Buffer.from(o.url.split(',')[1], 'base64')); delete o.url; }
      out[o.k] = o;
      console.log(`MEASURE ${old ? 'old' : 'new'} ${o.k}`, JSON.stringify(o));
      if (o.search) console.log(`SEARCH ${o.k} tried ${o.search.tried}: ${JSON.stringify(o.search.ok)}`);
    }
  }
  return out;
};

const N = await measure(false);
const O = process.env.OLD === '0' ? null : await measure(true);
const cm = (v) => (v == null ? '-' : (v * 100).toFixed(1));
console.log('\ncase | held old -> new (cm) | deepest frame old -> new | hand gap old -> new | moved (m)');
for (const c of CASES) {
  if (SEL && !SEL.test(c.k)) continue;
  const n = N[c.k], o = O?.[c.k];
  if (!n || n.missing) { check(`${c.k}: the case is there in the new run`, false, n); continue; }
  const mv = o && !o.missing ? Math.hypot(n.x - o.x, n.z - o.z) : null;
  console.log(`${c.k} | ${cm(o?.held)} -> ${cm(n.held)} | ${cm(o?.clip)} -> ${cm(n.clip)} | ${cm(o?.gap)} -> ${cm(n.gap)} | ${mv == null ? '-' : mv.toFixed(2)}`);
  check(`${c.k}: the work pose plays (not stood down)`, !n.stood, { anim: n.anim });
  check(`${c.k}: the head held in at most ${CLIP * 100} cm once the pose is in (${cm(n.held)} cm${o ? `; old ${cm(o.held)}` : ''})`, n.held <= CLIP, { held: n.held, old: o?.held });
  if (o && !o.missing) {
    check(`${c.k}: the deepest frame no deeper than old (${cm(n.clip)} vs ${cm(o.clip)} cm)`, n.clip <= o.clip + 0.01, { clip: n.clip, old: o.clip, tl: n.tl });
    if (c.peak) check(`${c.k}: the way in no longer dips (deepest frame at most 30 cm: ${cm(n.clip)})`, n.clip <= 0.3, { tl: n.tl, old: o.tl });
    check(`${c.k}: the working hand no farther off than old, or within 5 cm (${cm(n.gap)} vs ${cm(o.gap)} cm)`, n.gap == null || n.gap <= 0.05 || n.gap <= (o.gap ?? 0) + 0.005, { gap: n.gap, old: o.gap });
    check(`${c.k}: the stop within ${MOVE} m of old (it still works at the same thing: ${mv.toFixed(2)} m)`, mv <= MOVE, { new: [n.x, n.z, n.a], old: [o.x, o.z, o.a] });
  }
}
done();
await browser.close();
