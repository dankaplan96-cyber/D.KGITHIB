// VEHICLES-141 (src/game/vehicles141.js, props613.js's bridge): ORDER-141's boats, carts and the zeppelin's gondola in
// place of the code-built ones. Each area is loaded twice in its own fresh page, the player's way (a save's Continue,
// the other areas built behind the loading card), first with `?vehicles141=old` (the code-built vehicles), then as shipped:
//   - the pieces are placed (props613.js STATS613.new, '141:' keys), none fell back to the old one (STATS613.old), and
//     with `=old` (and `?props613=old`, Citadel) none is placed;
//   - the kit is not fetched at the title before Citadel's build (it is Citadel's: the barge, the list cart);
//   - the colliders are the old ones (a hash of every collider near the area), but the desert hand cart's, moved
//     0.35 m back with the new bed (listed);
//   - the list cart's group still poses (its pitch from the ground) and seats its riders and driver where it did;
//     the desert ferry's setVisible and the cloud skiffs' groups (they bob) are there;
//   - from fixed cameras at each vehicle (the hero and the people hidden, Balanced, 960×540, deviceScaleFactor 2): draw
//     calls (main + shadow) and triangles, old and new, printed (MEASURE); the pictures captures/vehicles141/<shot>-old.png
//     and -new.png, each pair from the same camera.
// Env: ONLY=citadel,desert,ballastra,isles,mine. SERVE=1 as the other suites. One browser at a time.
// Evidence wording: automated runtime only (SwiftShader).
import { launch, open, checker } from './lib/boot.mjs';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
const HERE = path.dirname(fileURLToPath(import.meta.url));
const FIX = path.join(HERE, 'fixtures/campaign'), CAP = path.join(HERE, '../captures/vehicles141');
const ONLY = process.env.ONLY ? process.env.ONLY.split(',') : null;
const { check, checkVisual, done } = checker({ info: 'always' });
const fx = (f) => JSON.parse(fs.readFileSync(path.join(FIX, f + '.save.json'), 'utf8')).origins.flatMap((o) => o.localStorage).find((kv) => kv.name === 'lba3_save_v1').value;
fs.mkdirSync(CAP, { recursive: true });

// shots: a name, where the hero is put (room, x, z: for the area's culling cells; he is hidden), the camera's target
// (resolved in the page: `t` a function's source returning {x, y, z}) and its offset from it
const REGIONS = [
  { id: 'citadel', fx: 'base-03', room: 'citadel', want: ['141:citadelBarge', '141:listCart'],
    shots: [
      { name: 'citadel-barge', t: `() => { const p = game.world.cargoLift.barge.getWorldPosition(new game.camera.position.constructor()); return { x: p.x, y: p.y + 0.3, z: p.z }; }`, off: [4.5, 3.4, -4.5] },
      { name: 'citadel-listcart', t: `async () => { const L = game.world.laneGate, S0 = (await import('/src/game/lanegate.js')).LANE.STOP; L.cart.show(true); L.cart.pose(S0.x, S0.z, Math.PI); return { x: L.cart.x, y: L.cart.group.position.y + 0.8, z: L.cart.z }; }`, off: [3.6, 2.6, -3.8] },
    ] },
  { id: 'desert', fx: 'base-07', room: 'desert', want: ['141:ferrySmall', '141:desertCart'],
    shots: [
      { name: 'desert-ferry', t: `() => { game.rooms.desert.ferry.setVisible(true); const p = game.rooms.desert.ferry.group.getWorldPosition(new game.camera.position.constructor()); return { x: p.x, y: p.y + 2.0, z: p.z }; }`, off: [9, 6.5, -11] },
      { name: 'desert-cart', t: `() => ({ x: 3400 - 28.9, y: game.physics.groundAt(3400 - 28.9, -41.9) + 0.7, z: -41.9 })`, off: [3.6, 2.4, 4.2] },
    ] },
  { id: 'ballastra', fx: 'base-12', build: ['ballastra', 'bl_arches', 'bl_gardens'], room: 'ballastra', want: ['141:blBarge', '141:blSkiff', '141:blRaft', '141:blBarrow'],
    shots: [
      { name: 'ballastra-barge', t: `() => ({ x: 3021.6, y: 0.8, z: -2983.4 })`, off: [-8, 7, -9] },
      { name: 'ballastra-skiffs', t: `() => ({ x: 3002.5, y: 0.3, z: -2981.4 })`, off: [3, 5, -9] },
      { name: 'ballastra-barrow', t: `() => { const y = game.physics.groundAt(3013.2, -2998.4); return { x: 3013.2, y: y + 0.4, z: -2998.4 }; }`, off: [2.2, 1.8, 2.6] },
    ] },
  { id: 'isles', fx: 'base-12', build: ['isle_knartas', 'isle_liftdock', 'isle_platform'], room: 'isle_knartas', want: ['141:cloudSkiff', '141:cloudSkiffBlue', '141:cloudSkiffOchre', '141:gondola', '141:oreCartLoaded'],
    shots: [
      { name: 'knartas-skiffs', room: 'isle_knartas', t: `() => { const c = game.regions.centreOf('isle_knartas'); return { x: c.x - 22, y: game.physics.groundAt(c.x - 17, c.z - 28) - 0.5, z: c.z - 28 }; }`, off: [8, 6, 6] },
      { name: 'knartas-gondola', room: 'isle_knartas', t: `() => { const L = (game.rooms.isle_knartas.landmarks || []).find((l) => l.kind === 'zeppelin'); return { x: L.x - 7.2, y: L.hy - 3.4, z: L.z }; }`, off: [5, 2.5, 6.5] },
      { name: 'platform-orecart', room: 'isle_platform', t: `() => { const c = game.regions.centreOf('isle_platform'); const x = c.x + 23.6, z = c.z - 9.5; return { x, y: game.physics.groundAt(x, z) + 0.5, z }; }`, off: [-3.2, 2.4, 3.0] },
    ] },
  { id: 'mine', fx: 'base-12', build: ['wm_landing'], room: 'wm_landing', want: ['141:oreCart', '141:oreCartLoaded'], shots: [] },
];

async function region(Rg, old) {
  const { browser, page } = await launch({ width: 960, height: 540, scale: 2 });   // (pictures at deviceScaleFactor 2)
  const ev = (f, a) => page.evaluate(f, a);
  await open(page, '?nocine' + (old ? '&vehicles141=old' : ''));
  const atTitle = await ev(async () => { const M = await import('/src/game/props613.js'); return M.STATS613.loads.map((l) => ({ n: l.n, at: l.at })); });
  await ev(() => { const G = game; G.settings.quality = 'balanced'; G.settings.qualityAuto = false; G.applySettings(); });
  await ev((v) => localStorage.setItem('lba3_save_v1', v), fx(Rg.fx));
  await ev(async () => {
    const G = game; G.testFreeze = false; G.startContinue(); const t0 = performance.now();
    while ((G._loadingAreas || G.state !== 'play' || G.trans) && performance.now() - t0 < 300000) { await new Promise((r) => setTimeout(r, 100)); if (G.state === 'dialog' && !G._loadingAreas && !G.trans) G.input.taps.add('KeyE'); }
    G.testFreeze = true; P.settle();
  });
  if (Rg.build) await ev(async (ids) => { const G = game; G.testFreeze = false; await G.buildAreas(ids); G.testFreeze = true; }, Rg.build);
  const r = await ev(async ({ Rg }) => {
    const G = game, M = await import('/src/game/props613.js');
    const c = G.regions.centreOf(Rg.room) || { x: 0, z: 0 };
    const near = (o) => Math.hypot((o.x ?? 0) - c.x, (o.z ?? 0) - c.z) < 420;
    const r2 = (v) => (v == null ? '' : Math.round(v * 100) / 100);
    const cols = G.physics.colliders.filter((o) => o.enabled !== false && near(o) && !o.fill && !o.liftCrate);
    const key = (o) => [o.type, r2(o.x), r2(o.z), r2(o.r), r2(o.hw), r2(o.hd), r2(o.top), r2(o.bottom), r2(o.rot), o.noStand ? 1 : 0, o.seeThrough ? 1 : 0, o.block ? 1 : 0].join(',');
    const list = cols.filter((o) => !(o.camSkip && o.type === 'box' && o.hw === 1.45 && o.hd === 1.15)).map(key).sort();
    let h = 0; for (const s of list.join('|')) h = (h * 31 + s.charCodeAt(0)) | 0;
    const out = { stats: JSON.parse(JSON.stringify(M.STATS613)), cols: { n: list.length, hash: h, list } };
    // the list cart (Citadel): its pose and seats
    if (Rg.id === 'citadel') {
      const L = G.world.laneGate, C = L?.cart;
      if (C) {
        C.show(true); C.pose(-45.8, 56.4, 0.3);
        const s0 = C.seat(0), d = C.driver();
        out.cart = { meshes: 0, pos: [r2(C.group.position.x), r2(C.group.position.y), r2(C.group.position.z)], rx: r2(C.group.rotation.x), seat0: [r2(s0.x), r2(s0.y), r2(s0.z), r2(s0.a)], driver: [r2(d.x), r2(d.y), r2(d.z)] };
        C.group.traverse((o) => { if (o.isMesh) out.cart.meshes++; });
        C.show(false);
      }
    }
    if (Rg.id === 'desert') { const F = G.rooms.desert.ferry; out.ferry = { vis: typeof F?.setVisible === 'function', meshes: 0 }; F?.group.traverse((o) => { if (o.isMesh) out.ferry.meshes++; }); }
    return out;
  }, { Rg });
  // the shots: the same camera old and new; draws and triangles counted on the frame drawn for the picture
  const rows = [];
  for (const S of Rg.shots) {
    const m = await ev(async ({ S, room }) => {
      const G = game, R = G.renderer.renderer, rm = S.room || room;
      const T = await (eval(S.t))();
      if (rm === 'citadel') G.exitRoom({ x: T.x, z: T.z, a: 0 }, true, true); else G.enterRoom(rm, { x: T.x, z: T.z, a: 0 }, true, true);
      G.camRig.snap(); G.step(1.0); P.settle(); G.step(0.3);
      const T2 = await (eval(S.t))();   // (again: a cart posed on the ground now built round him)
      const hid = []; const hide = (o) => { if (o) { hid.push([o, o.visible]); o.visible = false; } };
      hide(G.hero?.rig?.root); for (const n of G.npcs || []) hide(n.rig?.root); for (const e of G.enemies || []) hide(e.rig?.root);
      G.scene.traverse((o) => { if (o.isGroup && /^dog-/.test(o.name)) hide(o); });
      const cam = G.camera, place = () => { cam.position.set(T2.x + S.off[0], T2.y + S.off[1], T2.z + S.off[2]); cam.lookAt(T2.x, T2.y, T2.z); cam.updateMatrixWorld(); };
      const counts = { main: 0, shadow: 0, tris: 0 }, orig = R.renderBufferDirect.bind(R);
      R.renderBufferDirect = (c, scene, geo, mat, obj, grp) => {
        counts[scene ? 'main' : 'shadow']++;
        let n = 0;
        if (obj.isBatchedMesh && obj._multiDrawCounts) { for (let i = 0; i < obj._multiDrawCount; i++) n += obj._multiDrawCounts[i]; }
        else { const all = geo.index ? geo.index.count : geo.attributes.position?.count || 0; n = Math.min(all, geo.drawRange.count); if (grp) n = Math.min(n, grp.count); if (obj.isInstancedMesh) n *= obj.count; else if (geo.isInstancedBufferGeometry) n *= geo.instanceCount; }
        if (scene && (obj.isMesh || obj.isBatchedMesh)) counts.tris += n / 3;
        return orig(c, scene, geo, mat, obj, grp);
      };
      let last = null, got = null;
      for (let i = 0; i < 10; i++) {
        counts.main = counts.shadow = counts.tris = 0;
        place(); G.renderer.render();
        const k = counts.main + '/' + counts.shadow + '/' + Math.round(counts.tris);
        got = { ...counts, tris: Math.round(counts.tris) };
        if (k === last) break; last = k;
      }
      R.renderBufferDirect = orig;
      place(); G.renderer.render();
      window.__restore141 = hid;
      return got;
    }, { S, room: Rg.room });
    await page.screenshot({ path: path.join(CAP, `${S.name}-${old ? 'old' : 'new'}.png`) });
    await ev(() => { for (const [o, v] of window.__restore141 || []) o.visible = v; });
    rows.push({ shot: S.name, ...m });
  }
  await browser.close();
  return { atTitle, rows, ...r };
}

const sum = (rows, k) => rows.reduce((a, b) => a + b[k], 0);
for (const Rg of REGIONS) {
  if (ONLY && !ONLY.includes(Rg.id)) continue;
  const O = await region(Rg, true);
  const mine = (s) => Object.fromEntries(Object.entries(s).filter(([k]) => k.startsWith('141:')));
  check(`${Rg.id} old: no vehicle piece placed or asked for with ?vehicles141=old`, Object.keys(mine(O.stats.new)).length === 0 && Object.keys(mine(O.stats.old)).length === 0 && !O.stats.loads.some((l) => l.n === '141'), { new: mine(O.stats.new), old: mine(O.stats.old) });
  const N = await region(Rg, false);
  const placed = mine(N.stats.new);
  console.log(`COUNT ${Rg.id} ${JSON.stringify(placed)}`);
  check(`${Rg.id}: the area's vehicles are the kit's pieces`, Rg.want.every((k) => placed[k] > 0), { want: Rg.want, placed });
  check(`${Rg.id}: none fell back to the code-built one (the kit came before the area was built)`, Object.keys(mine(N.stats.old)).length === 0, mine(N.stats.old));
  check(`${Rg.id}: the kit not fetched before Citadel's build (not at the title's start)`, N.atTitle.filter((l) => l.n === '141').every((l) => N.atTitle.some((m) => m.n === 135 && m.at <= l.at)), N.atTitle);
  { const o = new Set(O.cols.list), n = new Set(N.cols.list), gone = O.cols.list.filter((k) => !n.has(k)), added = N.cols.list.filter((k) => !o.has(k));
    // (the desert hand cart's box: 0.35 m back with the new bed, the same size: desertold.js)
    const cart = (k) => /^box,3371\.1,-4[12]\.\d+,,1\.3,0\.8,/.test(k);
    const ok = N.cols.n === O.cols.n && gone.every(cart) && added.every(cart) && (Rg.id === 'desert' ? gone.length === 1 && added.length === 1 : gone.length === 0);
    check(`${Rg.id}: the colliders are the old ones (the desert cart's moved with its bed)`, ok, { old: [O.cols.n, O.cols.hash], new: [N.cols.n, N.cols.hash], gone: gone.slice(0, 6), added: added.slice(0, 6) }); }
  if (O.cart || N.cart) {
    check(`${Rg.id}: the list cart poses on the ground and seats its riders and driver where it did`, JSON.stringify({ ...O.cart, meshes: 0 }) === JSON.stringify({ ...N.cart, meshes: 0 }), { old: O.cart, new: N.cart });
    console.log(`CART meshes old ${O.cart?.meshes} new ${N.cart?.meshes}`);
  }
  if (N.ferry) check(`${Rg.id}: the ferry's group and setVisible kept`, N.ferry.vis && N.ferry.meshes > 0, { old: O.ferry, new: N.ferry });
  for (const [i, row] of N.rows.entries()) console.log(`MEASURE ${row.shot} old ${JSON.stringify(O.rows[i])} new ${JSON.stringify(row)}`);
  if (N.rows.length) {
    const t = { calls: [sum(O.rows, 'main') + sum(O.rows, 'shadow'), sum(N.rows, 'main') + sum(N.rows, 'shadow')], tris: [sum(O.rows, 'tris'), sum(N.rows, 'tris')] };
    console.log(`TOTAL ${Rg.id} ${JSON.stringify(t)}`);
    checkVisual(`${Rg.id}: draw calls at the vehicles not above the old (main + shadow, ${N.rows.length} shots)`, t.calls[1] <= t.calls[0], t);
  }
}
done();
