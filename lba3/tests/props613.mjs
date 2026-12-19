// PROPS-613 (src/game/props613.js): the guard for the six Blender kits put in place of the code-built pieces
// (ORDER-130 the Desert, 131 the Hamalayi, 132 Zeelich, 133 the islands and Ballastra, 134 the residents' hands, 135 the
// signs). Each region is loaded twice in its own fresh page, the player's way (a save's Continue, or the area built
// behind its loading card and entered), first with `?props613=old` (every kit off: the code-built pieces), then as
// shipped (every kit on), and compared:
//   - the new pieces are there, counted by piece (props613.js STATS613.new), and none fell back to the old one
//     (STATS613.old empty: every kit came before its area was built); with `?props613=old` none is placed;
//   - no kit was fetched before its area: at the title only the signs' kit (135, Citadel's own build);
//   - the colliders are the same (a hash of every non-sign collider of the region; the signposts' arm colliders follow
//     the new, longer arms: SIGNS-135, listed apart);
//   - from the play camera at fixed spots (Balanced, 960×540): draw calls (main + shadow pass) and triangles are not
//     above the old;
//   - the story hooks kept: the Desert troughs' `water` (R.troughs), the lanterns' flames;
//   - (Citadel) a resident at work holds the kit's prop in the right hand, gone when the pose ends.
// Captures: captures/props613/<region>-old.png / -new.png (the first spot of each region, the play camera).
// Env: ONLY=desert,citadel,... (default all); OLD=1: the old pieces only (no comparison: checks that nothing new is
// placed). SERVE=1 / GAME_URL as the other suites. One browser at a time.
// Evidence wording: automated runtime only (SwiftShader).
import { launch, open, checker } from './lib/boot.mjs';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
// MAGIC-2's toys (kit 147) sit under their own switch, ?magic613b=old, not ?props613=old: they are left out here.
const own613 = (st) => Object.keys(st || {}).filter((k) => !k.startsWith('147:'));
const HERE = path.dirname(fileURLToPath(import.meta.url));
const FIX = path.join(HERE, 'fixtures/campaign'), CAP = path.join(HERE, '../captures/props613');
const OLDONLY = !!process.env.OLD;
const ONLY = process.env.ONLY ? process.env.ONLY.split(',') : null;
const { check, checkVisual, done } = checker({ info: 'always' });
const fx = (f) => JSON.parse(fs.readFileSync(path.join(FIX, f + '.save.json'), 'utf8')).origins.flatMap((o) => o.localStorage).find((kv) => kv.name === 'lba3_save_v1').value;
fs.mkdirSync(CAP, { recursive: true });

// The regions: how each is loaded, its spots for the play camera (world x, z, the way he faces), the kits' pieces that
// must be placed there. Spots stand by the replaced pieces (the reports' places).
const D = (x, z, a = 0) => [3400 + x, z, a];   // (the Desert's frame: desert.js W, origin 3400, 0)
const H = (x, z, a = 0) => [4300 + x, z, a];   // (the Hamalayi's: hamalayi.js, origin 4300, 0)
const Z = (x, z, a = 0) => [2400 + x, z, a];   // (Zeelich's)
const B = (x, z, a = 0) => [3000 + x, -3000 + z, a];   // (Ballastra's Float Harbor)
const C = (dx, dz, a = 0) => ({ c: [dx, dz, a] });   // (from the room's centre: an island)
const REGIONS = [
  { id: 'citadel', fx: 'base-03', room: 'citadel', kits: [135], hands: true,
    spots: [[-44.6, 11.2, Math.PI], [-43.2, 35.2, Math.PI], [-62.6, 11, Math.PI / 2]],
    want: ['135:sfPost', '135:sfArm'] },
  { id: 'desert', fx: 'base-07', room: 'desert', kits: [130, 135],
    spots: [D(-26, -36, -Math.PI / 2), D(49, -50, Math.PI), D(39, -22, Math.PI), D(-36, 9, 0), D(-8, -41, Math.PI)],
    want: ['130:jarTerracotta', '130:jarOchre', '130:jarRust', '130:barrel', '130:sack', '130:trough', '130:cactus0', '130:cactus1', '130:cactus2', '130:spool', '130:lantern', '130:bucket'],
    // (PROPS-130: desertold.js's 14 jars, its barrels, sacks and corral troughs; the cacti that stand of desert.js's 26 + 60
    //  draws; the post's spool; the camp's and the post's lanterns; the dig's buckets)
    counts: { '130:jarTerracotta': 6, '130:jarOchre': 5, '130:jarRust': 3, '130:barrel': 5, '130:sack': 5, '130:trough': 3, '130:cactus0': 3, '130:cactus1': 6, '130:cactus2': 5, '130:spool': 1, '130:lantern': 6, '130:bucket': 6 } },
  { id: 'hamalayi', fx: 'base-10', room: 'hamalayi', kits: [131, 135],
    spots: [H(-6, 80, -0.71), H(15, -18, 2.36), H(3, 44, Math.PI), H(-5.6, -1, Math.PI)],
    want: ['131:lanternPost', '135:mtPost', '135:mtArm'] },
  { id: 'zeelich', fx: 'base-12', room: 'zeelich', kits: [132, 133, 135],
    spots: [Z(-4, 12, Math.PI), Z(-4, 36.8, Math.PI), Z(0, 20, 0)],
    want: ['132:cageLamp', '132:barrel'] },
  { id: 'islands', fx: 'base-12', build: ['isle_otringal', 'isle_knartas'], room: 'isle_otringal', kits: [132, 133, 135],
    spots: [C(12, 10, 0), C(-12, 8, Math.PI), C(6, -14, Math.PI / 2)], want: ['132:barrel', '133:frondTree', '135:esPost', '135:esArm'] },
  { id: 'isles2', fx: 'base-12', build: ['isle_orchard', 'isle_platform'], room: 'isle_orchard', kits: [132, 133, 135],
    spots: [C(8, 6, 0), C(-8, -6, Math.PI)], want: ['133:blossomTree', '133:hive', '135:boardSign', '133:bellFrame'] },   // (the Nectar Orchard's trees and hives; the Wannies' yard's board and bell)
  { id: 'platform', fx: 'base-12', build: ['isle_platform'], room: 'isle_platform', kits: [135, 133, 132],
    spots: [C(31, -20, Math.PI), C(38.3, 24, 0)], want: ['135:boardSign', '133:bellFrame'] },   // (the Building Company's board, its words on the kit's board; the yard's bell)
  { id: 'ballastra', fx: 'base-12', build: ['ballastra', 'bl_arches'], room: 'ballastra', kits: [133],
    spots: [B(18, -3, Math.PI), B(18, 3, 0), B(-3, 4, -Math.PI / 2)],
    want: ['133:blSack', '133:netPile', '133:blNetRack'] },
];

async function region(Rg, old) {
  const { browser, page } = await launch({ width: 960, height: 540 });
  const ev = (f, a) => page.evaluate(f, a);
  await open(page, '?nocine' + (old ? '&props613=old' : '&dress139=old&nature142=old&vehicles141=old&props138b=old')   /* (PROPS-138B's heavier pieces: their own guard, tests/props138b.mjs. DRESS-139 and NATURE-142 add pieces, VEHICLES-141's carry more triangles (tests/vehicles141.mjs): this test compares the kits that replace code-built ones, like for like) */);
  const atTitle = await ev(async (hoff) => { const M = await import('/src/game/props613.js'); const at = M.STATS613.loads.map((l) => l.n); if (hoff) M.HANDS613.off = true; return at; }, !!process.env.HANDSOFF);
  await ev(() => { const G = game; G.settings.quality = 'balanced'; G.settings.qualityAuto = false; G.applySettings(); });
  if (Rg.fx) {
    await ev((v) => localStorage.setItem('lba3_save_v1', v), fx(Rg.fx));
    await ev(async () => {
      const G = game; G.testFreeze = false; G.startContinue(); const t0 = performance.now();
      while ((G._loadingAreas || G.state !== 'play' || G.trans) && performance.now() - t0 < 300000) { await new Promise((r) => setTimeout(r, 100)); if (G.state === 'dialog' && !G._loadingAreas && !G.trans) G.input.taps.add('KeyE'); }
      G.testFreeze = true; P.settle();
    });
  }
  // (an area no save starts in: built behind its loading card once a save has put him in play — at the title the
  //  camera is the title's — then entered)
  if (Rg.build) await ev(async (ids) => { const G = game; G.testFreeze = false; await G.buildAreas(ids); G.testFreeze = true; }, Rg.build);
  const r = await ev(async ({ Rg }) => {
    const G = game, M = await import('/src/game/props613.js'), R = G.renderer.renderer;
    const c = G.regions.centreOf(Rg.room) || { x: 0, z: 0 };
    const near = (o) => Math.hypot((o.x ?? 0) - c.x, (o.z ?? 0) - c.z) < 420;
    const r2 = (v) => (v == null ? '' : Math.round(v * 100) / 100);
    const cols = G.physics.colliders.filter((o) => o.enabled !== false && near(o));
    const key = (o) => [o.type, r2(o.x), r2(o.z), r2(o.r), r2(o.hw), r2(o.hd), r2(o.top), r2(o.bottom), r2(o.rot), o.noStand ? 1 : 0, o.seeThrough ? 1 : 0, o.block ? 1 : 0].join(',');
    // (apart from the plain ones: the signs' arms (they follow the new arms), the notch fills physics makes between
    //  neighbouring colliders (NOTCHES-275: one between a post and its new arm), and Citadel's statue, whose top is
    //  measured from its posed figures and moves by a centimetre or two from run to run with the kits off as well)
    const statue = (o) => o.camSkip && !o.fill && o.type === 'box' && o.hw === 1.45 && o.hd === 1.15;
    const plainK = cols.filter((o) => !o.sign && !o.fill && !statue(o)).map(key).sort(), signK = cols.filter((o) => o.sign || o.fill).map(key).sort();
    let h = 0; for (const s of plainK.join('|')) h = (h * 31 + s.charCodeAt(0)) | 0;
    const rows = [];
    M.HANDS613.off = true;   // (the kits' comparison: no prop in hand — the hands are measured apart below)
    // (the people out of the picture while it is measured: the kits change still things, and where the residents have
    //  walked by then — the builds run in time slices — moved the counts by a few draws between two runs of the same side)
    const hid = []; for (const n of G.npcs || []) { const o = n.rig?.root; if (o) { hid.push([o, o.visible]); o.visible = false; } }
    // (and the dogs, dogs.js: they wander, and where they stood moved the counts as much — Citadel's poodle in view at
    //  the ring's west spot in one run and not in the next, either side, 7 main + 7 shadow draws: FEEDBACK-REGISTRY #208)
    G.scene.traverse((o) => { if (o.isGroup && /^dog-/.test(o.name)) { hid.push([o, o.visible]); o.visible = false; } });
    // (not counted: the Desert's oasis pour, desert.js PUZZLES-205 — its ring grows and fades with the game's clock, and at
    //  the camp's ring spot it was in view in one run and not in the next of the same side, a 40-triangle draw: #208)
    const skip = new Set([G.rooms.desert?.oasisPour?.stream, G.rooms.desert?.oasisPour?.ring].filter(Boolean));
    // (the pieces' spots, then a ring of four 35 m out from the room's centre looking in: views across the area, so a draw batch
    //  that lands in another cell (drawbatch.js: the kits' pieces join the shared colour batch) is weighed over the area)
    const spots = Rg.spots.map((s) => (s.c ? [c.x + s.c[0], c.z + s.c[1], s.c[2]] : s)).concat([[35, 0], [0, 35], [-35, 0], [0, -35]].map(([dx, dz]) => [c.x + dx, c.z + dz, Math.atan2(-dx, -dz)]));
    // (each spot measured three times, each pass after the others: the least of each count is kept — the shadow pass's
    //  draws differ by a few between two identical runs where its cascades were last refreshed, SAME=1 shows it)
    for (let pass = 0; pass < 3; pass++) for (const [si, [x, z, a]] of spots.entries()) {
      if (Rg.room === 'citadel') G.exitRoom({ x, z, a }, true, true); else G.enterRoom(Rg.room, { x, z, a }, true, true);
      G.camRig.snap(); G.step(1.2); P.settle(); G.step(0.6); G.camRig.snap(); G.step(0.1);   // (snapped again: the camera behind him as he faces now, not as the last spot left it)
      // (the draw batches settle over a few frames: measured once two frames in a row agree)
      const counts = { main: 0, shadow: 0, tris: 0 };
      const orig = R.renderBufferDirect.bind(R);
      R.renderBufferDirect = (cam, scene, geo, mat, obj, grp) => {
        if (skip.has(obj)) return orig(cam, scene, geo, mat, obj, grp);
        counts[scene ? 'main' : 'shadow']++;
        if (scene && Rg.dump && si === 0 && !pass) { const ch = []; let o = obj; for (let i = 0; i < 3 && o; i++) { ch.push(o.name || o.type); o = o.parent; } let mem = null; if (obj.name === 'drawBatch') for (const A of G.drawBatch.areas.values()) for (const C of A.cells.values()) if (C.mesh === obj) mem = C.list.map((M) => { const q = []; let o = M.o; for (let i = 0; i < 3 && o; i++) { q.push(o.name || o.type); o = o.parent; } const g = M.o.geometry; return [q.join('<'), Math.round((g.index ? g.index.count : g.attributes.position.count) / 3), M.o.material?.color?.getHexString?.() || '', Math.round(M.o.getWorldPosition(new obj.position.constructor()).x), Math.round(M.o.getWorldPosition(new obj.position.constructor()).z)]; }); (G.__dump ||= []).push([ch.join('<'), mat.name || mat.type, (mat.color ? mat.color.getHexString() : '') + (mat.vertexColors ? 'vc' : ''), geo.boundingSphere ? Math.round(geo.boundingSphere.radius) : 0, mem]); }
        let n = 0;
        if (obj.isBatchedMesh && obj._multiDrawCounts) { for (let i = 0; i < obj._multiDrawCount; i++) n += obj._multiDrawCounts[i]; }
        else { const all = geo.index ? geo.index.count : geo.attributes.position?.count || 0; n = Math.min(all, geo.drawRange.count); if (grp) n = Math.min(n, grp.count); if (obj.isInstancedMesh) n *= obj.count; else if (geo.isInstancedBufferGeometry) n *= Math.min(geo.instanceCount, Infinity); }
        if (obj.isMesh || obj.isBatchedMesh) counts.tris += n / 3;
        return orig(cam, scene, geo, mat, obj, grp);
      };
      let last = null, got = null;
      for (let i = 0; i < 12; i++) {
        counts.main = counts.shadow = counts.tris = 0; G.__dump = [];
        G.perf.beginFrame(); G.frame(1 / 30, true);
        const k = counts.main + '/' + counts.shadow + '/' + Math.round(counts.tris);
        got = { ...counts, tris: Math.round(counts.tris) };
        if (k === last) break; last = k;
      }
      R.renderBufferDirect = orig;
      const row = { at: [x, z].map(Math.round), hero: [G.hero.pos.x, G.hero.pos.z].map(Math.round), ...got, room: G.room?.id ?? 'citadel' };
      if (Rg.dump && si === 0 && !pass) row.dump = G.__dump;
      if (!pass) rows.push(row); else { const q = rows[si]; for (const k of ['main', 'shadow', 'tris']) q[k] = Math.min(q[k], row[k]); }
    }
    M.HANDS613.off = false; for (const [o, v] of hid) o.visible = v;
    // (Citadel: the residents at work, a minute and a half of their rounds, the hero walked up to one at work every 6 s
    //  (a far one is drawn at its lower detail, and holds nothing): a prop in the right hand only while a pose that holds
    //  one plays and is not stood down; seen once at least)
    let hands = null;
    if (Rg.hands) {
      hands = { seen: 0, by: {}, bad: [], samples: 0, loaded: false, first: null, visits: [] };
      let vi = 0;
      for (let t = 0; t < 90; t++) {
        if (t % 6 === 0) {
          const w = G.npcs.filter((n) => n.present !== false && n.rig?.root?.visible && M.HOLD_POSES.includes(n.rig.anim) && !n.carryMesh && !n.inside);
          const n = w[vi++ % Math.max(1, w.length)];
          if (n) { const p = n.rig.root.position, y = n.rig.root.rotation.y; G.exitRoom({ x: p.x + Math.sin(y) * 2.2, z: p.z + Math.cos(y) * 2.2, a: y + Math.PI }, true, true); G.camRig.snap(); hands.visits.push(n.def?.id); }
        }
        G.step(1); G.perf.beginFrame(); G.frame(1 / 60, true);   // (a drawn frame: who is near and in view is read from the last one drawn, drawcull.js FarCull)
        await new Promise((r) => setTimeout(r, 0));   // (a turn of the page's loop: the hands' kit, fetched at the first work pose, arrives)
        hands.samples++;
        for (const a of M.HELD613) {
          const m = a._h613?.mesh; if (!m) continue;
          const anim = a.rig.anim, on = m.visible && !!a._h613.name;
          const ok = M.HOLD_POSES.includes(anim) && a.rig.standFor !== anim && m.parent === a.rig.j.armR.hand;
          if (on) { hands.seen++; hands.by[a._h613.name] = (hands.by[a._h613.name] || 0) + 1; if (!hands.first) hands.first = { id: a.def?.id, x: a.rig.root.position.x, z: a.rig.root.position.z, a: a.rig.root.rotation.y, name: a._h613.name, anim }; }
          if (on && !ok) hands.bad.push({ id: a.def?.id, anim, prop: a._h613.name, standFor: a.rig.standFor });
        }
      }
      hands.loaded = M.ready613(134);
      hands.bad = hands.bad.slice(0, 8);
    }
    // the area's own triangles and materials: every mesh under its root but the draw batches' (no view in it)
    const root = Rg.room === 'citadel' ? G.world?.root : G.rooms[Rg.room]?.group || G.scene.children.find((o) => o.name === Rg.room);
    const area = { tris: 0, meshes: 0, mats: 0 };
    const people = new Set([...(G.npcs || []).map((n) => n.rig?.root), G.hero?.rig?.root, ...(G.enemies || []).map((e) => e.rig?.root)].filter(Boolean));   // (the people: not the area's own pieces)
    const walk = (o, f) => { if (people.has(o)) return; f(o); for (const c of o.children) walk(c, f); };
    if (root) { const ms = new Set(); walk(root, (o) => { if (!o.isMesh || o.isSkinnedMesh || o.name === 'drawBatch' || o.parent?.name === 'drawBatch' || o.name === 'hand613') return; const g = o.geometry; area.tris += (g.index ? g.index.count : g.attributes.position.count) / 3 * (o.isInstancedMesh ? o.count : 1); area.meshes++; ms.add(o.material?.uuid); }); area.tris = Math.round(area.tris); area.mats = ms.size; area.root = root.name || '(world root)'; }
    return { area, hands, stats: JSON.parse(JSON.stringify(M.STATS613)), cols: { n: plainK.length, hash: h, list: plainK, signs: signK.length, signList: signK }, rows,
      troughs: (G.rooms.desert && Rg.room === 'desert') ? (G.rooms.desert.troughs || []).map((t) => [r2(t.x), r2(t.z), r2(t.y), r2(t.len)]) : null };
  }, { Rg });
  // the play camera's picture at the first spot
  await ev(({ Rg }) => { const G = game, c0 = G.regions.centreOf(Rg.room) || { x: 0, z: 0 }, s0 = Rg.spots[0], [x, z, a] = s0.c ? [c0.x + s0.c[0], c0.z + s0.c[1], s0.c[2]] : s0; if (Rg.room === 'citadel') G.exitRoom({ x, z, a }, true, true); else G.enterRoom(Rg.room, { x, z, a }, true, true); G.camRig.snap(); G.step(1.2); P.settle(); G.step(0.6); G.renderer.render(); }, { Rg });
  await page.screenshot({ path: path.join(CAP, `${Rg.id}-${old ? 'old' : 'new'}.png`) });
  // (a resident at work with the prop in hand, seen close: the camera 1.8 m before it, at its chest, the hero by it; the
  //  same frame drawn with the prop and with it hidden — the hands' own cost, apart from the kits' comparison)
  if (r.hands?.first && !old) {
    r.hands.cost = await ev(async ({ f }) => {
      const G = game, M = await import('/src/game/props613.js'), R = G.renderer.renderer;
      G.exitRoom({ x: f.x + Math.sin(f.a) * 1.6 + Math.cos(f.a) * 1.0, z: f.z + Math.cos(f.a) * 1.6 - Math.sin(f.a) * 1.0, a: f.a + Math.PI }, true, true);
      let A = null;
      for (let t = 0; t < 120 && !A; t++) { G.step(0.5); G.perf.beginFrame(); G.frame(1 / 60, true); await new Promise((r) => setTimeout(r, 0)); A = [...M.HELD613].find((a) => a._h613?.mesh?.visible && Math.hypot(a.rig.root.position.x - G.hero.pos.x, a.rig.root.position.z - G.hero.pos.z) < 30) || null; }
      if (!A) return { held: 0 };
      const p = A.rig.root.position, y = A.rig.root.rotation.y, m = A._h613.mesh;
      const hw = A.rig.j.armR.hand.getWorldPosition(new p.constructor()); const sh = () => { G.camera.position.set(hw.x + Math.sin(y) * 1.3 - Math.cos(y) * 0.5, hw.y + 0.35, hw.z + Math.cos(y) * 1.3 + Math.sin(y) * 0.5); G.camera.lookAt(hw.x, hw.y, hw.z); G.camera.updateMatrixWorld(); };   // (before it and to its right hand's side, looking at the hand)
      const cnt = () => { const k = { main: 0, tris: 0 }, o = R.renderBufferDirect.bind(R); R.renderBufferDirect = (cam, sc, geo, mat, obj, grp) => { if (sc) { k.main++; k.tris += Math.min(geo.index ? geo.index.count : geo.attributes.position.count, geo.drawRange.count) / 3; } return o(cam, sc, geo, mat, obj, grp); }; sh(); G.renderer.render(); R.renderBufferDirect = o; return k; };
      cnt(); const withP = cnt(); m.visible = false; cnt(); const noP = cnt(); m.visible = true; cnt();
      return { who: A.def?.id, prop: A._h613.name, anim: A.rig.anim, held: [...M.HELD613].filter((a) => a._h613?.mesh?.visible).length, calls: [noP.main, withP.main], tris: [Math.round(noP.tris), Math.round(withP.tris)] };
    }, { f: r.hands.first });
    await page.screenshot({ path: path.join(CAP, `${Rg.id}-hands.png`) });
  }
  await browser.close();
  return { atTitle, ...r };
}

const sum = (rows, k) => rows.reduce((a, b) => a + b[k], 0);
for (const Rg of REGIONS) {
  if (ONLY && !ONLY.includes(Rg.id)) continue;
  if (process.env.DUMP) Rg.dump = true;   // (DUMP=1: what the first spot draws in the main pass, both sides)
  const O = await region(Rg, !process.env.SAMENEW);   // (SAMENEW=1: both runs new — the new side's own noise)
  check(`${Rg.id} old: no kit piece placed with ?props613=old`, own613(O.stats.new).length === 0 && own613(O.stats.old).length === 0, { new: O.stats.new, old: O.stats.old });
  if (O.hands) check(`${Rg.id} old: no prop in hand with ?props613=old`, O.hands.seen === 0, O.hands);
  if (OLDONLY) { console.log('OLD', Rg.id, JSON.stringify({ rows: O.rows, cols: O.cols.n })); continue; }
  const N = await region(Rg, !!process.env.SAME);   // (SAME=1: both runs old — the comparison's own noise)
  const here = (s) => Object.fromEntries(Object.entries(s).filter(([k]) => Rg.kits.includes(+k.split(':')[0])));
  const placed = here(N.stats.new);
  check(`${Rg.id}: every kit piece of the region placed (counted by piece)`, Rg.want.every((k) => placed[k] > 0) && Object.keys(placed).length > 0, placed);
  if (Rg.counts) { const off = Object.entries(Rg.counts).filter(([k, n]) => (placed[k] || 0) !== n); check(`${Rg.id}: as many of each piece as the code-built ones it replaces (the reports' counts)`, off.length === 0, off.map(([k, n]) => `${k}: ${placed[k] || 0} placed, ${n} expected`)); }
  console.log(`COUNT ${Rg.id} ${JSON.stringify(placed)}`);
  if (N.hands) {
    console.log(`HANDS ${JSON.stringify({ seen: N.hands.seen, by: N.hands.by, samples: N.hands.samples, first: N.hands.first, cost: N.hands.cost })}`);
    check(`${Rg.id}: residents at work hold the kit's props in the right hand (HANDS-134)`, N.hands.loaded && N.hands.seen > 0, N.hands);
    check(`${Rg.id}: a held prop only while its pose plays (gone when the pose ends or is stood down)`, N.hands.bad.length === 0, N.hands.bad);
  }
  const fell = here(N.stats.old), loose = Object.fromEntries(Object.entries(N.stats.old).filter(([k]) => !(k in fell)));
  check(`${Rg.id}: no piece of the region's kits fell back to the code-built one (each kit came before its area was built)`, Object.keys(fell).length === 0, fell);
  if (Object.keys(loose).length) console.log(`INFO ${Rg.id}: pieces of other regions' kits drawn the old way here (their kit is not this area's): ${JSON.stringify(loose)}`);
  check(`${Rg.id}: nothing fetched at the title but Citadel's own build's kits (the signs', DRESS-139's Citadel kit)`, N.atTitle.every((n) => n === 135 || n === '139citadel' || String(n) === '147'), { title: N.atTitle, loads: N.stats.loads });
  { const o = new Set(O.cols.list), n = new Set(N.cols.list), gone = O.cols.list.filter((k) => !n.has(k)).slice(0, 8), added = N.cols.list.filter((k) => !o.has(k)).slice(0, 8);
    check(`${Rg.id}: the colliders are the old ones (all but the signs' arms)`, N.cols.n === O.cols.n && N.cols.hash === O.cols.hash, { old: [O.cols.n, O.cols.hash], new: [N.cols.n, N.cols.hash], gone, added }); }
  if (N.cols.signs !== O.cols.signs) console.log(`INFO ${Rg.id}: sign colliders ${O.cols.signs} → ${N.cols.signs}`);
  if (N.troughs) check(`${Rg.id}: the troughs' water kept (R.troughs, story/kit2.js waterNear)`, JSON.stringify(N.troughs) === JSON.stringify(O.troughs), { old: O.troughs, new: N.troughs });
  const t = { calls: [sum(O.rows, 'main') + sum(O.rows, 'shadow'), sum(N.rows, 'main') + sum(N.rows, 'shadow')], main: [sum(O.rows, 'main'), sum(N.rows, 'main')], shadow: [sum(O.rows, 'shadow'), sum(N.rows, 'shadow')], tris: [sum(O.rows, 'tris'), sum(N.rows, 'tris')] };
  console.log(`AREA ${Rg.id} ${JSON.stringify({ old: O.area, new: N.area })}`);
  check(`${Rg.id}: the area's triangles (every mesh under its root) not above the old`, N.area.tris <= O.area.tris && N.area.root, { old: O.area, new: N.area });
  console.log(`MEASURE ${Rg.id} old ${JSON.stringify(O.rows)}`);
  console.log(`MEASURE ${Rg.id} new ${JSON.stringify(N.rows)}`);
  checkVisual(`${Rg.id}: draw calls from the play camera not above the old (main + shadow, ${Rg.spots.length} spots, Balanced)`, t.calls[1] <= t.calls[0], t);
  checkVisual(`${Rg.id}: triangles from the play camera not above the old`, t.tris[1] <= t.tris[0], t);
}
done();
