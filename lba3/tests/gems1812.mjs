// GEMS-1812 (docs/lba-maturity/GEMS-1812.md): the crystals' gem look and the pickups' shapes, gloss and motion, and
// their switch. Short: two page loads (the default and ?gems1812=old), a new game each, no story walked.
//   1. the switch: on, the shells / cores / pickups carry the gem parts and the glints exist; old, none of them, the
//      pickup meshes leave the scene the frame they are taken (as before)
//   2. pickups give the same both ways: a coin +1 Kash, a heart +3 life, a flask its 30 % of magic, a clover +1 leaf
//      (and a heart at full life is not taken)
//   3. one geometry and one material per kind, shared by every pickup of it; spawning ten more of each compiles no new
//      program
//   4. the crystal count is unchanged: the singing crystals' spots, the well cave's and the crystal galleries' crystal
//      triangles are the same both ways
//   5. on: a taken pickup's moment (it stays ~0.4 s, shrinks, then goes); glints appear near crystals in the galleries,
//      never more than 10; in the well few (its clusters keep their own glints)
// Run: SERVE=1 node tests/gems1812.mjs
import { launch, open, menu, checker } from './lib/boot.mjs';
const { check, done } = checker({ info: 'always' });

async function run(query) {
  const { browser, page } = await launch({ width: 960, height: 540 });
  const ev = (f, a) => page.evaluate(f, a);
  await open(page, '?nocine' + query);
  await menu(page, 'new');
  const out = await ev(async () => {
    const G = game, h = G.hero, R3 = G.renderer.renderer;
    const B = await import('/src/game/bonuslook.js'), X = await import('/src/game/gems1812.js');
    const r = { on: X.GEMS1812 };
    // the singing crystals' spots and pickups
    r.spots = G.crystalSpots().length;
    r.crystalPickups = G.pickups.list.filter((p) => p.type === 'crystal').length;
    // 2. what they give (the hero stands still; each pickup put on him)
    const take = (type, setup) => {
      setup();
      const p = G.pickups.spawn(type, h.pos.x, h.pos.y + 0.8, h.pos.z);
      p.delay = 0;
      const meshIn = () => !!p.mesh.parent;
      G.step(0.05);
      const gone = !G.pickups.list.includes(p), inScene = meshIn();
      G.step(0.6);
      const after = meshIn();
      if (!gone) { G.scene.remove(p.mesh); G.pickups.list.splice(G.pickups.list.indexOf(p), 1); }
      return { gone, inSceneRightAfter: inScene, inSceneLater: after };
    };
    const g = {};
    let c0 = h.coins; g.coin = { ...take('coin', () => {}), d: h.coins - c0 };
    h.hp = 3; g.heart = { ...take('heart', () => {}), hp: h.hp };
    h.hp = h.maxHp; g.heartFull = take('heart', () => {});
    G.pickups.list.filter((p) => p.type === 'heart').forEach((p) => { G.scene.remove(p.mesh); }); G.pickups.list = G.pickups.list.filter((p) => p.type !== 'heart');
    h.mp = 0; g.flask = { ...take('flask', () => {}), mp: h.mp, mpMax: h.mpMax };
    const cl0 = h.clovers; g.clover = { ...take('clover', () => { if (h.cloverFull()) h.clovers = h.cloverMax - 1; }), d: h.clovers - Math.min(cl0, h.cloverMax - 1) };
    r.gives = g;
    // 3. one geometry + one material per kind; no new program for more of them
    G.renderer.render();
    const prog0 = R3.info.programs.length;
    const kinds = ['coin', 'heart', 'flask', 'clover', 'crystal'], made = [];
    for (const k of kinds) for (let i = 0; i < 10; i++) made.push(G.pickups.spawn(k, h.pos.x + 3 + i * 0.4, h.pos.y + 0.5, h.pos.z + 3 + kinds.indexOf(k) * 0.5));
    G.renderer.render();
    r.programsAdded = R3.info.programs.length - prog0;
    r.shared = Object.fromEntries(kinds.map((k) => {
      const ms = made.filter((p) => p.type === k).map((p) => p.mesh);
      return [k, { geo: new Set(ms.map((m) => m.geometry)).size, mat: new Set(ms.map((m) => m.material)).size, geoIsBonus: ms[0].geometry === (k === 'crystal' ? B.crystalGeo() : B[k + 'Geo']()), matIsBonus: ms[0].material === B.bonusMat(k) }];
    }));
    for (const p of made) { G.scene.remove(p.mesh); G.pickups.list.splice(G.pickups.list.indexOf(p), 1); }
    // 1. the switch's marks
    r.marks = { heart: B.bonusMat('heart').userData.gems1812 || null, coin: B.bonusMat('coin').userData.gems1812 || null, crystalShell: B.bonusMat('crystal').userData.gems1812 || null, crystalCore: B.bonusMat('crystalCore').userData.gems1812 || null, heartColours: !!B.heartGeo().attributes.color };
    // 4. crystal triangles in a place (every mesh drawn with a crystal material, the room's own)
    const tris = (root) => { let n = 0, m = 0; root.traverse((o) => { if (o.isMesh && o.material?.userData?.crystal) { m++; const gg = o.geometry; n += (gg.index ? gg.index.count : gg.attributes.position.count) / 3; } }); return { meshes: m, tris: n }; };
    G.enterRoom('well', null, true, true); G.step(0.5);
    r.well = tris(G.rooms.well.group);
    let wMax = 0; for (let i = 0; i < 120; i++) { G.step(1 / 60); if (i % 15 === 0) G.renderer.render(); wMax = Math.max(wMax, X.gemsGlints().live); }
    r.wellGlints = { ...X.gemsGlints(), maxLive: wMax };
    G.enterRoom('c3gallery', null, true, true); G.step(0.5);
    r.gallery = tris(G.rooms.c3gallery.group);
    let maxLive = 0, drawnFrames = 0;
    for (let i = 0; i < 240; i++) { G.step(1 / 60); if (i % 15 === 0) G.renderer.render(); const s = X.gemsGlints(); maxLive = Math.max(maxLive, s.live); if (s.drawn) drawnFrames++; }
    r.galleryGlints = { ...X.gemsGlints(), maxLive, drawnFrames };
    G.renderer.render();
    return r;
  });
  await browser.close();
  return out;
}

const A = await run('');
console.log('ON  ', JSON.stringify(A));
const O = await run('&gems1812=old');
console.log('OLD ', JSON.stringify(O));

// 1. the switch
check('on: the switch reads on', A.on === true);
check('on: pickups glossy, crystals gem shell + breathing core, vertex colours', A.marks.heart === 'gemGloss' && A.marks.coin === 'gemGloss' && A.marks.crystalShell === 'gemShell' && A.marks.crystalCore === 'gemCore' && A.marks.heartColours, A.marks);
check('old: the switch reads old', O.on === false);
check('old: no gem parts anywhere (the materials and shapes before)', !O.marks.heart && !O.marks.coin && !O.marks.crystalShell && !O.marks.crystalCore && !O.marks.heartColours, O.marks);
check('old: a taken pickup leaves the scene at once (as before)', ['coin', 'heart', 'flask', 'clover'].every((k) => O.gives[k].gone && !O.gives[k].inSceneRightAfter), O.gives);
check('old: no glints', O.wellGlints.entries === 0 && O.galleryGlints.entries === 0 && O.galleryGlints.drawnFrames === 0, O.galleryGlints);
// 2. the same gifts
const gift = (r) => ({ coin: r.gives.coin.d, heart: r.gives.heart.hp, heartFullTaken: r.gives.heartFull.gone, flask: r.gives.flask.mp, clover: r.gives.clover.d });
check('gives the same both ways (coin +1, heart +3, full life: not taken, flask, clover +1)', JSON.stringify(gift(A)) === JSON.stringify(gift(O)) && gift(A).coin === 1 && gift(A).heart === 6 && !gift(A).heartFullTaken && gift(A).clover === 1, { on: gift(A), old: gift(O) });
// 3. shared geometry / material
for (const [k, s] of Object.entries(A.shared)) check(`on: ${k}: one geometry, one material for ten (the module's own)`, s.geo === 1 && s.mat === 1 && s.geoIsBonus && s.matIsBonus, s);
check('on: ten more of each kind compile no new program', A.programsAdded === 0, A.programsAdded);
check('old: ten more of each kind compile no new program', O.programsAdded === 0, O.programsAdded);
// 4. crystal counts
check('the singing crystals: the same spots and pickups both ways', A.spots === O.spots && A.crystalPickups === O.crystalPickups, { on: [A.spots, A.crystalPickups], old: [O.spots, O.crystalPickups] });
check('the well cave: the same crystal meshes and triangles both ways', A.well.meshes === O.well.meshes && A.well.tris === O.well.tris && A.well.tris > 0, { on: A.well, old: O.well });
check('the crystal galleries: the same crystal meshes and triangles both ways', A.gallery.meshes === O.gallery.meshes && A.gallery.tris === O.gallery.tris && A.gallery.tris > 0, { on: A.gallery, old: O.gallery });
// 5. on: the moment and the glints
check('on: a taken pickup stays a moment, then goes', ['coin', 'heart', 'flask', 'clover'].every((k) => A.gives[k].gone && A.gives[k].inSceneRightAfter && !A.gives[k].inSceneLater), A.gives);
check('on: the well: few of ours (its clusters keep their own glints; ≤ 4 at once)', A.wellGlints.maxLive <= 4, A.wellGlints);
check('on: glints come and go in the galleries, sparse (≤ 10 at once)', A.galleryGlints.cands > 0 && A.galleryGlints.drawnFrames > 0 && A.galleryGlints.maxLive <= 10, A.galleryGlints);
process.exit(done() ? 1 : 0);
