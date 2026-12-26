// WATER-1812 (docs/lba-maturity/WATER-1812.md): every still water surface on Citadel's water (oldwater.js: basinWater,
// stillWater). `?water1812=old` gives the old surfaces. One process, two browsers one after the other (the switch on,
// then `?water1812=old`), each a new game, the same places in the same order, the same camera and settings (Balanced,
// 960 × 540): the program count is the session's, so both sessions visit alike.
//   SURFACE  each place: the new build has its still surfaces (by kind), the old build none anywhere and its old
//            material where it can be found (merged plain colours cannot be: those places check the new side only)
//   KITS     the kit pieces' water triangles out of their slots (kit126 fountain 16 + 10, tap 10; kit146 fountain
//            14 + 10, well 12; props130 trough 2; the well's water piece 16, piece only): KIT_STATS, and the slot's
//            index shorter by that much than the old build's
//   COST     at each place's spot, the follow camera settled: draw calls (shadow pass included; the least of six
//            frames) and programs, new within +2 of old
//   SOLIDS   the colliders and the ground on a grid round each spot: the same in both builds
//   SHOTS    (unless NOSHOTS) the follow camera and a near held view, each place and build, into OUT
//            (default /tmp/water1812-shots/)
// Each area is built as the game's loader builds it (regions.buildAsync: its Blender kits fetched first; a build on the
// spot draws the old pieces). ONLY=id,id limits the places. Automated runtime only (SwiftShader): neither the look nor a GPU's frame cost is checked.
import { launch, open, menu, done, checker } from './lib/boot.mjs';
import fs from 'node:fs';
import path from 'node:path';
const { check } = checker({ info: 'always' });
const OUT = process.env.OUT || '/tmp/water1812-shots/';
if (!process.env.NOSHOTS) fs.mkdirSync(OUT, { recursive: true });
const ONLY = process.env.ONLY ? new Set(process.env.ONLY.split(',')) : null;

// the places: the room (null: Citadel), where the water is (a function run in the page: world {x, y, z} or null), what
// the new build must have there (still kinds, counted over the room's group), the old material to find in the old build
// (a colour on a lit material in the room's group), and a story state to set first
// Principal Island's kit fountains: their surfaces are merged into one mesh per material, so a fountain is found as a
// cluster of that mesh's points (kit126 `fountain`, basin r 1.03; kit146 `greenFountain`, basin r 1.19): its middle,
// at the basin's height
const FOUNT = `(G, big) => { const V = G.hero.pos.constructor, cl = []; G.room.group.updateMatrixWorld(true);
  G.room.group.traverse((o) => { if (!o.isMesh || o.material?.userData?.oldWater !== 'still:fountain') return; const P = o.geometry.attributes.position, v = new V();
    for (let i = 0; i < P.count; i++) { v.fromBufferAttribute(P, i).applyMatrix4(o.matrixWorld); let c = cl.find((c) => Math.hypot(c.cx - v.x, c.cz - v.z) < 4);
      if (!c) cl.push(c = { cx: v.x, cz: v.z, y: 1e9, x0: 1e9, x1: -1e9, z0: 1e9, z1: -1e9 }); c.y = Math.min(c.y, v.y); c.x0 = Math.min(c.x0, v.x); c.x1 = Math.max(c.x1, v.x); c.z0 = Math.min(c.z0, v.z); c.z1 = Math.max(c.z1, v.z); } });
  const c = cl.find((c) => (Math.max(c.x1 - c.x0, c.z1 - c.z0) > 2.22) === big); return c ? { x: (c.x0 + c.x1) / 2, y: c.y, z: (c.z0 + c.z1) / 2 } : null; }`;
const PLACES = [
  { id: 'zplaza', room: 'zeelich', at: 'G.room.fountain', kinds: { basin: 2 }, old: { name: 'fountain water', map: true } },
  { id: 'ztrough', room: 'zeelich', at: 'still', kinds: { 'still:dark': 1 }, near: [1.4, 2.2, -2.4] },
  { id: 'otringal', room: 'isle_otringal', at: 'still', kinds: { 'still:fountain': 1 }, old: { color: 'bfeef6' } },
  { id: 'hotel', room: 'otrhotel', at: 'still', kinds: { 'still:pool': 1 }, old: { color: '3a8ab0' } },
  { id: 'p68', room: 'p68', at: 'still', kits: true, kinds: { 'still:fountain': 1, 'still:dark': 1 } },
  { id: 'p68fountain', room: 'p68', at: `(${FOUNT})(G, false)`, kinds: { 'still:fountain': 1 } },
  { id: 'p68green', room: 'p68', at: `(${FOUNT})(G, true)`, kinds: { 'still:fountain': 1 } },
  { id: 'desert', room: 'desert', at: "(() => { let m = null; G.room.group.traverse((o) => { if (o.name === 'dp1 fountain water') m = o; }); m?.parent && (m.visible = true); return m && m.getWorldPosition(new m.position.constructor()); })()", kinds: { 'still:fountain': 1, 'still:dark': 1 }, named: 'dp1 fountain water' },
  { id: 'bath', room: 'hc_wbath', at: 'still', kinds: { 'still:pool': 1 }, old: { color: '5fb8d0' } },
  { id: 'hcourt', room: 'hc_court', at: 'still', kinds: { 'still:roomDark': 1 }, old: { color: '5fb8d0' }, near: [-2.2, 2.0, -1.8] },
  { id: 'citadel', room: null, at: "(() => { let m = null; G.scene.traverse((o) => { if (o.name === 'lane trough water') m = o; }); return m && m.getWorldPosition(new m.position.constructor()); })()", kinds: { 'still:fountain': 1, 'still:dark': 1 }, named: 'lane trough water',
    prep: 'G.world.life?.pump?.setRunning(true); G.world.well?.setWater?.(true);' },
  // (Zeelich again, after Citadel: the room built a second time has the same surfaces, none piled up)
  { id: 'zplaza2', room: 'zeelich', at: 'G.room.fountain', kinds: { basin: 2 }, old: { name: 'fountain water', map: true }, again: 'zplaza' },
].filter((p) => !ONLY || ONLY.has(p.id));

async function session(old, spots) {
  const { browser, context, page } = await launch({ width: 960, height: 540 });
  await context.addInitScript(() => { try { localStorage.setItem('sunshard_settings_v1', JSON.stringify({ quality: 'balanced', qPicked: true, qualityAuto: false, camera: 'follow' })); } catch {} });
  const ev = (f, a) => page.evaluate(f, a);
  await open(page, '?nocine' + (old ? '&water1812=old' : '')); await menu(page, 'new');
  await ev(() => { const G = game; for (let i = 0; i < 80 && G.state !== 'play'; i++) { G.input.taps.add('KeyE'); G.step(0.05); } Object.assign(G.flags, { prologueDone: true, intro: true }); P.settle(); });
  const res = {};
  for (const p of PLACES) {
    const r = await ev(async ([p, spot]) => {
      const G = game, h = G.hero, PH = G.physics, V = h.pos.constructor;
      if (p.room && G.room?.id !== p.room) { await G.regions?.buildAsync?.([p.room], 'water1812'); G.regions?.ensure?.(p.room, 'water1812'); G.enterRoom(p.room, null, true, true); for (let i = 0; i < 60 && (G.trans || G.state !== 'play'); i++) { if (G.state === 'dialog') G.input.taps.add('KeyE'); G.step(0.1); } }
      if (!p.room && G.room) { G.exitRoom({ x: -40, z: 60, a: 0 }, true, true); for (let i = 0; i < 20; i++) G.step(0.1); }
      // (Principal Island's kits come on a promise)
      if (p.kits) for (let i = 0; i < 120; i++) { let k = null; G.room.group.traverse((o) => { if (o.name === 'p68kits') k = o; }); if (k) break; await new Promise((res) => setTimeout(res, 250)); }
      if (p.prep) (0, eval)(`(G) => { ${p.prep} }`)(G);
      const root = p.room ? G.room.group : G.scene;
      root.updateMatrixWorld(true);   // (a kit group that came on a promise may not have been drawn yet)
      const still = {}, where = [];
      let oldFound = 0, named = null;
      root.traverse((o) => { if (!o.isMesh) return; const m = o.material, k = m?.userData?.oldWater;
        if (k && (k === 'basin' || String(k).startsWith('still:'))) { still[k] = (still[k] || 0) + 1; o.geometry.computeBoundingBox(); const c = o.geometry.boundingBox.getCenter(new V()).applyMatrix4(o.matrixWorld); where.push({ k, x: +c.x.toFixed(2), y: +c.y.toFixed(2), z: +c.z.toFixed(2) }); }
        if (p.old?.color && m?.color && m.isMeshStandardMaterial && m.color.getHexString() === p.old.color) oldFound++;
        if (p.old?.name && o.name === p.old.name && m?.isMeshStandardMaterial && (!p.old.map || m.map)) oldFound++;
        if (p.named && o.name === p.named) named = m.type; });
      let anyStill = 0; G.scene.traverse((o) => { const k = o.material?.userData?.oldWater; if (o.isMesh && k && (k === 'basin' || String(k).startsWith('still:'))) anyStill++; });
      // the spot: the place's water (the new build's surface where the place names none, the old build its recorded spot)
      let at = spot;
      if (!at) { if (p.at === 'still') at = where.find((w) => Object.keys(p.kinds).includes(w.k)) || null; else at = (0, eval)(`(G) => ${p.at}`)(G); at = at && { x: at.x, y: at.y ?? 0, z: at.z }; }
      if (!at) return { id: p.id, room: G.room?.id ?? 'citadel', state: G.state, at: null, still, where, anyStill, oldFound, named, calls: 0, programs: 0, hash: '', solids: 0, kits: null };
      const sx = at.x + 2.6, sz = at.z + 2.2;
      h.pos.set(sx, PH.groundAt(sx, sz, (at.y || 0) + 3), sz); h.angle = Math.atan2(at.x - sx, at.z - sz); h.vy = 0; h.onGround = true; G.lastSafe = { x: sx, z: sz };
      G.state = 'play'; G.camRig.override = null; G.camRig.snap(); if (G.camRig.ch) G.camRig.ch.init = false;
      for (let i = 0; i < 12; i++) G.step(0.25); for (let i = 0; i < 20; i++) G.frame(1 / 30, false);
      const R = G.renderer, WR = R.renderer || R;
      // (the least of six frames a quarter second apart: birds, sparks and passers-by come and go between boots)
      let calls = Infinity, tris = 0;
      for (let i = 0; i < 6; i++) { G.step(0.25); G.frame(1 / 30, true); WR.info.reset(); G.frame(1 / 30, true); if (WR.info.render.calls < calls) { calls = WR.info.render.calls; tris = WR.info.render.triangles; } }
      const programs = WR.info.programs?.length ?? null;
      // the solids and the ground round the spot
      let hs = 2166136261 >>> 0; const add = (v) => { hs ^= Math.round(v * 1000) | 0; hs = Math.imul(hs, 16777619) >>> 0; };
      const seen = new Set(); for (let x = -8; x <= 8; x += 2) for (let z = -8; z <= 8; z += 2) for (const c of PH.near(at.x + x, at.z + z)) seen.add(c);
      const list = [...seen].sort((a, b) => a.x - b.x || a.z - b.z || (a.top || 0) - (b.top || 0));
      for (const c of list) { for (const k of ['x', 'z', 'r', 'hw', 'hd', 'rot', 'top', 'bottom']) add(c[k] || 0); for (const k of ['block', 'seeThrough', 'noBall', 'noStand', 'enabled']) add(c[k] ? 1 : 0); }
      for (let x = -6; x <= 6; x++) for (let z = -6; z <= 6; z++) add(PH.groundAt(at.x + x, at.z + z, (at.y || 0) + 3));
      // the kits' cuts
      let kits = null;
      {
        const OWm = await import('/src/game/oldwater.js'), K126 = await import('/src/game/kit126.js');
        const P613 = await import('/src/game/props613.js');
        if (p.id === 'desert') { const P130m = await import('/src/game/props130.js'); await P130m.loadProps130(); P130m.props130Geometry('trough', 'wood'); }
        kits = { s613: { kit: P613.STATS613.new['130:trough'] || 0, old: P613.STATS613.old['130:trough'] || 0 }, stats: { ...OWm.KIT_STATS }, fountainIdx: K126.kit126Geometry('fountain', 'stone')?.index?.count ?? null, tapIdx: K126.kit126Geometry('tapHot', 'stone')?.index?.count ?? null };
      }
      return { id: p.id, room: G.room?.id ?? 'citadel', state: G.state, at, still, where: where.slice(0, 6), anyStill, oldFound, named, calls, tris, programs, solids: list.length, hash: hs.toString(16), kits };
    }, [p, spots[p.id] || null]);
    res[p.id] = r;
    console.log((old ? 'OLD ' : 'NEW ') + JSON.stringify(r));
    if (!process.env.NOSHOTS && r.at) {
      await page.screenshot({ path: path.join(OUT, `${p.id}-${old ? 'old' : 'new'}-play.png`), timeout: 180000 });
      await ev(([at, d]) => { const G = game, V = G.hero.pos.constructor; G.camRig.override = { pos: new V(at.x + d[0], (at.y || 0) + d[1], at.z + d[2]), look: new V(at.x, at.y || 0, at.z) }; G.camRig.snap(); for (let i = 0; i < 4; i++) G.frame(1 / 30, false); G.frame(1 / 30, true); return true; }, [r.at, p.near || [2.2, 2.4, 2.8]]);
      await page.screenshot({ path: path.join(OUT, `${p.id}-${old ? 'old' : 'new'}-near.png`), timeout: 180000 });
      await ev(() => { game.camRig.override = null; game.camRig.snap(); });
    }
  }
  await browser.close();
  return res;
}

const NEW = await session(false, {});
const spots = Object.fromEntries(Object.entries(NEW).map(([k, v]) => [k, v.at]));
const OLD = await session(true, spots);
for (const p of PLACES) {
  const n = NEW[p.id], o = OLD[p.id];
  if (!n.at || !o.at) { check(`${p.id}: the water found`, false, { n: n.at, o: o.at, where: n.where }); continue; }
  check(`${p.id}: both builds in play at the water (${n.room})`, n.state === 'play' && o.state === 'play' && !!n.at, { n: n.at, o: o.at });
  check(`${p.id} NEW: the still surfaces there (${Object.entries(p.kinds).map(([k, c]) => `${k} ≥ ${c}`).join(', ')})`, Object.entries(p.kinds).every(([k, c]) => (n.still[k] || 0) >= c), n.still);
  if (p.old) check(`${p.id} NEW: the old material gone`, n.oldFound === 0, n.oldFound);
  if (p.named) check(`${p.id}: the named surface on the still water (new) and as it was (old)`, n.named === 'ShaderMaterial' && o.named === 'MeshStandardMaterial', { n: n.named, o: o.named });
  check(`${p.id} OLD: no still water anywhere${p.old ? ', the old material there' : ''}`, o.anyStill === 0 && (!p.old || o.oldFound > 0), { still: o.anyStill, old: o.oldFound });
  check(`${p.id}: draw calls ${o.calls} → ${n.calls}, programs ${o.programs} → ${n.programs} (each within +2)`, n.calls <= o.calls + 2 && n.programs <= o.programs + 2, { calls: [o.calls, n.calls], programs: [o.programs, n.programs], tris: [o.tris, n.tris] });
  check(`${p.id}: the solids and the ground round the water the same in both builds`, n.hash === o.hash && n.solids === o.solids, { n: [n.solids, n.hash], o: [o.solids, o.hash] });
  if (p.again) check(`${p.id}: entered again, the same still surfaces as the first visit`, JSON.stringify(n.still) === JSON.stringify(NEW[p.again].still) && n.where.length === NEW[p.again].where.length, { first: NEW[p.again].still, again: n.still });
  if (p.kits) {
    const S = n.kits.stats, want = { 'kit126:fountain@0.4': 16, 'kit126:fountain@1.19': 10, 'kit146:greenFountain@0.46': 14, 'kit146:greenFountain@1.19': 10, 'kit146:drinkingWell@0.2': 12 };
    check('p68 KITS NEW: the water triangles found and cut (kit126 fountain 16 + 10, kit146 fountain 14 + 10, well 12)', Object.entries(want).every(([k, c]) => S[k] === c), S);
    check('p68 KITS: kit126 fountain\'s stone slot 26 triangles shorter than the old build\'s', n.kits.fountainIdx === o.kits.fountainIdx - 78, { n: n.kits.fountainIdx, o: o.kits.fountainIdx });
    check('p68 KITS: kit126 tapHot\'s stone slot 10 triangles shorter than the old build\'s', n.kits.tapIdx === o.kits.tapIdx - 30, { n: n.kits.tapIdx, o: o.kits.tapIdx });
    check('p68 KITS OLD: nothing cut', Object.keys(o.kits.stats).length === 0, o.kits.stats);
  }
  if (p.id === 'desert') check(`desert KITS: props130 trough's two water triangles cut (new), none (old); the desert's troughs drawn as the kit's ${n.kits.s613.kit}, as the old pieces ${n.kits.s613.old}`, n.kits.stats['props130:trough@0.88'] === 2 && !o.kits.stats['props130:trough@0.88'], { n: n.kits.stats['props130:trough@0.88'], o: o.kits.stats['props130:trough@0.88'] });
}
done();
