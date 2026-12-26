// PROPS-138B (src/game/props613.js PROPS138B, docs/lba-maturity/PROPS-138.md): the guard for ORDER-138's 44 pieces put in
// place of the code-built props they rebuild. Each region is loaded twice in its own fresh page, the player's way (a save's
// Continue, or the area built behind its loading card and entered), first with `?props138b=old` (the code-built props),
// then as shipped, and compared:
//   - the region's pieces are placed (props613.js STATS613.new, by piece) and none fell back to the old one (STATS613.old:
//     the kit came before its area was built); with `?props138b=old` none is placed;
//   - nothing fetched at the title but Citadel's own build's kits (135, 139citadel, 141, 138citadel, 138isles, and 147: MAGIC-2's toys);
//   - the colliders: the old ones, but those the new shape changed (tagged `p138`, listed apart);
//   - the story hooks kept: Citadel's well empties and fills (W.well.setWater), the heat posts' crystals where they were
//     (W.heatPosts.posts);
//   - from the play camera at fixed spots (Balanced, 960×540, deviceScaleFactor 2): draw calls (main + shadow pass) and
//     triangles, old and new, measured (printed, not judged: the pieces are heavier by design, PROPS-138.md's budget).
// Pictures: captures/props138b/<region>-<spot>-old.png / -new.png, the same camera at each spot.
// Env: ONLY=citadel,desert,... (default all). SERVE=1 / GAME_URL as the other suites. One browser at a time.
// Evidence wording: automated runtime only (SwiftShader).
import { launch, open, checker } from './lib/boot.mjs';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
const HERE = path.dirname(fileURLToPath(import.meta.url));
const FIX = path.join(HERE, 'fixtures/campaign'), CAP = path.join(HERE, '../captures/props138b');
const ONLY = process.env.ONLY ? process.env.ONLY.split(',') : null;
const { check, checkVisual, done } = checker({ info: 'always' });
const fx = (f) => JSON.parse(fs.readFileSync(path.join(FIX, f + '.save.json'), 'utf8')).origins.flatMap((o) => o.localStorage).find((kv) => kv.name === 'lba3_save_v1').value;
fs.mkdirSync(CAP, { recursive: true });

const D = (x, z, a = 0) => [3400 + x, z, a];   // (the Desert's frame)
const Z = (x, z, a = 0) => [2400 + x, z, a];   // (Zeelich's)
const B = (x, z, a = 0) => [3000 + x, -3000 + z, a];   // (Ballastra's Float Harbor)
const C = (dx, dz, a = 0) => [dx, dz, a, 'rel'];   // (from the room's centre: an island; its name follows)
const face = (x, z, tx, tz) => [x, z, Math.atan2(tx - x, tz - z)];   // (stand at x, z facing tx, tz)
// spots: [x, z, a, name]; want: the pieces that must be placed in the region
const REGIONS = [
  { id: 'citadel', fx: 'base-03', room: 'citadel', kit: '138citadel', hooks: true,
    spots: [[...face(-42, 3.5, -42, -4), 'well'], [...face(-41.5, 79, -48, 78.5), 'garden'], [...face(-52.2, 9.2, -55.6, 4.2), 'cartstop'], [...face(-75, -86, -75, -76), 'depot']],
    want: ['radio', 'well', 'wellWater', 'flowerPot', 'windowBox', 'heatPost', 'awningPole', 'cartBench', 'cartPost', 'fencePost', 'bitt'] },
  { id: 'desert', fx: 'base-07', room: 'desert', kit: '138desert',
    spots: [[...face(...D(-10, -41.5), ...D(-10.3, -47.6)), 'camp'], [...face(...D(40, -23.5), ...D(41.5, -31.3)), 'post'], [...face(...D(32, -27.5), ...D(29.4, -32.6)), 'heap'], [...face(...D(-14, -36.5), ...D(-15.6, -40)), 'crates']],
    want: ['oldCrate', 'campCrate', 'stool', 'drumRed', 'drumBlue', 'awning', 'awningBlue', 'lanternPost', 'tentSand', 'tentSage', 'tarpHeap', 'sampleTray', 'pickaxe', 'shovel'] },
  { id: 'hamalayi', fx: 'base-10', room: 'hamalayi', kit: '138hamalayi',
    spots: [[...face(4286, -1, 4285, -6), 'tin'], [...face(4252, -67.5, 4252, -72.6), 'pack']],
    want: ['tin', 'pack'] },
  { id: 'zeelich', fx: 'base-12', room: 'zeelich', kit: '138zeelich', also: ['138isles'],
    spots: [[...face(...Z(-28, -13), ...Z(-28, -21)), 'palisade'], [...Z(-4, 12, Math.PI), 'street']],
    want: ['plank0', 'plank1', 'plank2'] },
  { id: 'islands', fx: 'base-12', build: ['isle_otringal', 'isle_knartas'], room: 'isle_otringal', kit: '138isles',
    spots: [[...C(12, 10, 0), 'a'], [...C(-12, 8, Math.PI), 'b']], want: ['bin', 'railingBay'] },
  { id: 'ballastra', fx: 'base-12', build: ['ballastra', 'bl_arches'], room: 'ballastra', kit: '138ballastra',
    spots: [[...B(18, -3, Math.PI), 'a'], [...B(18, 3, 0), 'b']], want: ['blBollard', 'blRailBay', 'ballastPot'] },
];

async function region(Rg, old) {
  const { browser, page } = await launch({ width: 960, height: 540, scale: 2 });
  const ev = (f, a) => page.evaluate(f, a);
  await open(page, '?nocine' + (old ? '&props138b=old' : ''));
  const atTitle = await ev(async () => { const M = await import('/src/game/props613.js'); M.HANDS613.off = true; return M.STATS613.loads.map((l) => l.n); });
  await ev(() => { const G = game; G.settings.quality = 'balanced'; G.settings.qualityAuto = false; G.applySettings(); });
  await ev((v) => localStorage.setItem('lba3_save_v1', v), fx(Rg.fx));
  await ev(async () => {
    const G = game; G.testFreeze = false; G.startContinue(); const t0 = performance.now();
    while ((G._loadingAreas || G.state !== 'play' || G.trans) && performance.now() - t0 < 300000) { await new Promise((r) => setTimeout(r, 100)); if (G.state === 'dialog' && !G._loadingAreas && !G.trans) G.input.taps.add('KeyE'); }
    G.testFreeze = true; P.settle();
  });
  if (Rg.build) await ev(async (ids) => { const G = game; G.testFreeze = false; await G.buildAreas(ids); G.testFreeze = true; }, Rg.build);
  const r = await ev(async ({ Rg }) => {
    const G = game, M = await import('/src/game/props613.js'), R = G.renderer.renderer;
    const c = G.regions.centreOf(Rg.room) || { x: 0, z: 0 };
    const near = (o) => Math.hypot((o.x ?? 0) - c.x, (o.z ?? 0) - c.z) < 420;
    const r2 = (v) => (v == null ? '' : Math.round(v * 100) / 100);
    const cols = G.physics.colliders.filter((o) => o.enabled !== false && near(o));
    const key = (o) => [o.type, r2(o.x), r2(o.z), r2(o.r), r2(o.hw), r2(o.hd), r2(o.top), r2(o.bottom), r2(o.rot), o.noStand ? 1 : 0, o.seeThrough ? 1 : 0, o.block ? 1 : 0].join(',');
    const statue = (o) => o.camSkip && !o.fill && o.type === 'box' && o.hw === 1.45 && o.hd === 1.15;
    const plainK = cols.filter((o) => !o.sign && !o.fill && !o.p138 && !statue(o)).map(key).sort(), tagged = cols.filter((o) => o.p138).map(key).sort();
    let h = 0; for (const s of plainK.join('|')) h = (h * 31 + s.charCodeAt(0)) | 0;
    // the story hooks (Citadel)
    let hooks = null;
    if (Rg.hooks) {
      const W = G.world, wl = W.well;
      const ws = []; G.scene.traverse((o) => { if (o.isMesh && o.userData.keep && o.geometry && /wellWater|^$/.test(o.geometry.userData.kit613 || '') && Math.hypot(o.getWorldPosition(new o.position.constructor()).x - wl.x, o.getWorldPosition(new o.position.constructor()).z - wl.z) < 0.5) ws.push(o); });
      const water = ws[0];
      const read = () => (water ? { y: Math.round(water.getWorldPosition(new water.position.constructor()).y * 100) / 100, col: water.material.color.getHexString() } : null);
      wl.setWater(true); const wet = read(); wl.setWater(false); const dry = read();
      wl.setWater(!!G.story?.flags?.c1_water);
      hooks = { wet, dry, posts: (W.heatPosts?.posts || []).map((p) => [r2(p.x), r2(p.y), r2(p.z)]) };
    }
    const hid = []; for (const n of G.npcs || []) { const o = n.rig?.root; if (o) { hid.push([o, o.visible]); o.visible = false; } }
    G.scene.traverse((o) => { if (o.isGroup && /^dog-/.test(o.name)) { hid.push([o, o.visible]); o.visible = false; } });
    const spots = Rg.spots.map((s) => (s[3] === 'rel' ? [c.x + s[0], c.z + s[1], s[2], s[4]] : s));
    const rows = [];
    for (let pass = 0; pass < 2; pass++) for (const [si, [x, z, a, name]] of spots.entries()) {
      if (Rg.room === 'citadel') G.exitRoom({ x, z, a }, true, true); else G.enterRoom(Rg.room, { x, z, a }, true, true);
      G.camRig.snap(); G.step(1.2); P.settle(); G.step(0.6); G.camRig.snap(); G.step(0.1);
      const counts = { main: 0, shadow: 0, tris: 0 };
      const orig = R.renderBufferDirect.bind(R);
      R.renderBufferDirect = (cam, scene, geo, mat, obj, grp) => {
        counts[scene ? 'main' : 'shadow']++;
        let n = 0;
        if (obj.isBatchedMesh && obj._multiDrawCounts) { for (let i = 0; i < obj._multiDrawCount; i++) n += obj._multiDrawCounts[i]; }
        else { const all = geo.index ? geo.index.count : geo.attributes.position?.count || 0; n = Math.min(all, geo.drawRange.count); if (grp) n = Math.min(n, grp.count); if (obj.isInstancedMesh) n *= obj.count; else if (geo.isInstancedBufferGeometry) n *= Math.min(geo.instanceCount, Infinity); }
        if (scene && (obj.isMesh || obj.isBatchedMesh)) counts.tris += n / 3;
        return orig(cam, scene, geo, mat, obj, grp);
      };
      let last = null, got = null;
      for (let i = 0; i < 12; i++) {
        counts.main = counts.shadow = counts.tris = 0;
        G.perf.beginFrame(); G.frame(1 / 30, true);
        const k = counts.main + '/' + counts.shadow + '/' + Math.round(counts.tris);
        got = { ...counts, tris: Math.round(counts.tris) };
        if (k === last) break; last = k;
      }
      R.renderBufferDirect = orig;
      const row = { spot: name, at: [x, z].map(Math.round), ...got };
      if (!pass) rows.push(row); else { const q = rows[si]; for (const k of ['main', 'shadow', 'tris']) q[k] = Math.min(q[k], row[k]); }
    }
    for (const [o, v] of hid) o.visible = v;
    const mem = { geometries: R.info.memory.geometries, textures: R.info.memory.textures };
    return { hooks, mem, stats: JSON.parse(JSON.stringify(M.STATS613)), cols: { n: plainK.length, hash: h, list: plainK, tagged }, rows, spots };
  }, { Rg });
  // the pictures: the play camera at each spot, people and dogs hidden, the same frame both sides
  for (const [x, z, a, name] of r.spots) {
    await ev(({ Rg, x, z, a }) => {
      const G = game;
      for (const n of G.npcs || []) if (n.rig?.root) n.rig.root.visible = false;
      if (Rg.room === 'citadel') G.exitRoom({ x, z, a }, true, true); else G.enterRoom(Rg.room, { x, z, a }, true, true);
      G.camRig.snap(); G.step(1.2); P.settle(); G.step(0.6); G.camRig.snap(); G.step(0.1); G.renderer.render();
    }, { Rg, x, z, a });
    await page.screenshot({ path: path.join(CAP, `${Rg.id}-${name}-${old ? 'old' : 'new'}.png`) });
  }
  const loads = await ev(async () => (await import('/src/game/props613.js')).STATS613.loads);
  const bytes = await ev(() => performance.getEntriesByType('resource').filter((e) => /props138_/.test(e.name)).map((e) => [e.name.replace(/^.*\//, ''), e.transferSize || e.encodedBodySize || e.decodedBodySize, Math.round(e.duration)]));
  await browser.close();
  return { atTitle, loads, bytes, ...r };
}

const sum = (rows, k) => rows.reduce((a, b) => a + b[k], 0);
for (const Rg of REGIONS) {
  if (ONLY && !ONLY.includes(Rg.id)) continue;
  const O = await region(Rg, true);
  const mine = (s) => Object.fromEntries(Object.entries(s).filter(([k]) => k.startsWith('138')));
  check(`${Rg.id} old: no ORDER-138 piece placed with ?props138b=old`, !Object.keys(mine(O.stats.new)).length && !Object.keys(mine(O.stats.old)).length, { new: mine(O.stats.new), old: mine(O.stats.old) });
  const N = await region(Rg, false);
  const placed = mine(N.stats.new);
  console.log(`COUNT ${Rg.id} ${JSON.stringify(placed)}`);
  const missing = Rg.want.filter((p) => !(placed[Rg.kit + ':' + p] > 0));
  check(`${Rg.id}: the region's ORDER-138 pieces placed`, !missing.length, { missing });
  check(`${Rg.id}: no ORDER-138 piece fell back to the code-built one (the kit came before its area)`, !Object.keys(mine(N.stats.old)).length, mine(N.stats.old));
  check(`${Rg.id}: nothing fetched at the title but Citadel's own build's kits`, N.atTitle.every((n) => [135, '139citadel', '141', '138citadel', '138isles', '147'].includes(n))   // ('147': MAGIC-2's ball toys, fetched with Citadel's build since 68ad16ea6), N.atTitle);
  { // (an old collider in the place of a tagged new one (same kind, x, z and flags; its size may change) is the one the new shape replaced)
    const at = (k) => { const f = k.split(','); return [...f.slice(0, 3), ...f.slice(-3)].join(','); }, swapped = new Set(N.cols.tagged.map(at));
    const oldL = O.cols.list.filter((k) => !swapped.has(at(k))), o = new Set(oldL), n = new Set(N.cols.list);
    const gone = oldL.filter((k) => !n.has(k)), added = N.cols.list.filter((k) => !o.has(k));
    check(`${Rg.id}: the colliders are the old ones but those the new shapes changed (tagged p138)`, !gone.length && !added.length, { old: oldL.length, new: N.cols.n, replaced: O.cols.list.length - oldL.length, gone: gone.slice(0, 8), added: added.slice(0, 8) }); }
  console.log(`COLLIDERS ${Rg.id} p138 (new shapes): ${N.cols.tagged.length} ${JSON.stringify(N.cols.tagged.slice(0, 12))}`);
  if (N.hooks) {
    check(`${Rg.id}: the well's water fills and empties (setWater), as before`, !!(N.hooks.wet && N.hooks.dry && N.hooks.wet.y > N.hooks.dry.y && N.hooks.wet.col === O.hooks.wet?.col && N.hooks.dry.col === O.hooks.dry?.col), { old: O.hooks, new: { wet: N.hooks.wet, dry: N.hooks.dry } });
    check(`${Rg.id}: the heat posts' crystals where they were`, JSON.stringify(N.hooks.posts) === JSON.stringify(O.hooks.posts) && N.hooks.posts.length > 0, { n: N.hooks.posts.length });
  }
  const t = { calls: [sum(O.rows, 'main') + sum(O.rows, 'shadow'), sum(N.rows, 'main') + sum(N.rows, 'shadow')], main: [sum(O.rows, 'main'), sum(N.rows, 'main')], shadow: [sum(O.rows, 'shadow'), sum(N.rows, 'shadow')], tris: [sum(O.rows, 'tris'), sum(N.rows, 'tris')] };
  console.log(`MEASURE ${Rg.id} old ${JSON.stringify(O.rows)}`);
  console.log(`MEASURE ${Rg.id} new ${JSON.stringify(N.rows)}`);
  console.log(`TOTAL ${Rg.id} ${JSON.stringify(t)} mem old ${JSON.stringify(O.mem)} new ${JSON.stringify(N.mem)}`);
  console.log(`KITS ${Rg.id} loads ${JSON.stringify(N.loads.filter((l) => String(l.n).startsWith('138')))} bytes ${JSON.stringify(N.bytes)}`);
  checkVisual(`${Rg.id}: pictures written, old and new at the same spots`, N.spots.every(([, , , n]) => fs.existsSync(path.join(CAP, `${Rg.id}-${n}-new.png`)) && fs.existsSync(path.join(CAP, `${Rg.id}-${n}-old.png`))), N.spots.map((s) => s[3]));
}
done();
