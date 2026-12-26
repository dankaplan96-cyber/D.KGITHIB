// DESERTOWN-2112 (docs/lba-maturity/DESERTOWN-2112.md): the owner's faults on Desert Island, 21.12. Short, chapter 4
// (base-07-dig), Desert Island, by the game's own movement (the player harness steers with the keys):
//   1  FERRYQUAY: the basin's quay ring one level floor in the arm's paving (rays down), the ground under it never over
//      it, water to its faces (no bank), its four faces straight; the boat where it was, clear; by the keys from the
//      head's west end by the FERRY board round the ring, up the yard's ramp, up from the sand east of it
//   2  DORANBOAT (and BOATSAME): Desert Island's moored ferry, Citadel's and Port-Belooga's one model (the same geometry
//      and materials); the films' crafts at both ends of desert ⇄ Citadel the same model
//   3  ODDSTEPS: the plaza's stair ten even rises from the plaza (0.3) to the quay (2.3), no tread under the ground;
//      by the keys up it from the plaza (under FERRYQUAY: down the ring's north wall)
//   4  CRATES: on the crane's quay three crates, no stone cube through them (one collider each spot)
//   5  every ?…2112=old: each as before (the quay's stone gone and the boat back, the old boat, the old stair, the cubes)
// SERVE=1 answers this checkout. Automated runtime only (headless Chromium).
import fs from 'node:fs';
import { launch, open, menu, done, checker } from './lib/boot.mjs';
const { check } = checker({ info: 'always' });
const save = (name) => JSON.parse(fs.readFileSync(new URL('./fixtures/campaign/' + name, import.meta.url), 'utf8')).origins.flatMap((o) => o.localStorage).find((kv) => kv.name === 'lba3_save_v1').value;

async function session(q) {
  const { browser, page } = await launch();
  const ev = (f, a) => page.evaluate(f, a);
  // (mergedrop=old: a merged piece's picture is read from its vertices' layer, which MERGEDROP-2312 lets go of)
  await open(page, '?nocine&mergedrop=old' + q); await ev((v) => localStorage.setItem('lba3_save_v1', v), save('base-07-dig.save.json')); await open(page, '?nocine&mergedrop=old' + q); await menu(page, 'continue');
  await ev(async () => { P.settle(); await game.regions?.ensure?.('desert', 'test');
    const G = game, D = G.rooms.desert, o = D.group.position;
    window.TT = {
      o, L: (x, z) => ({ x: o.x + x, z: o.z + z }),
      here: () => ({ room: G.room?.id, x: +(G.hero.pos.x - (G.room === D ? o.x : 0)).toFixed(2), y: +G.hero.pos.y.toFixed(2), z: +(G.hero.pos.z - (G.room === D ? o.z : 0)).toFixed(2) }),
      put: (x, z, a = 0) => { if (G.room !== D) G.enterRoom('desert', { ...TT.L(x, z), a }, true); const h = G.hero, p = TT.L(x, z); h.pos.set(p.x, G.physics.groundAt(p.x, p.z, 40), p.z); h.angle = a; h.vy = 0; h.onGround = true; P.settle(); },
      walk: (pts) => { let r = { r: 'none' }; for (const [x, z] of pts) { const w = TT.L(x, z); r = P.go(w.x, w.z, { tol: 0.5, maxT: 40 }); if (r.r !== 'arrived') return { r: r.r, at: TT.here(), to: [x, z] }; } P.settle(); return { r: r.r, at: TT.here() }; },
      clear: () => { const h = G.hero; return +G.physics.overlapAt(h.pos.x, h.pos.z, h.pos.y, h.radius || 0.4).toFixed(3); },
      cols: (x, z, r) => G.physics.colliders.filter((c) => c.enabled !== false && Math.hypot(c.x - o.x - x, c.z - o.z - z) < r).map((c) => ({ hw: +(c.hw ?? c.r).toFixed(2), hd: +(c.hd ?? c.r).toFixed(2), top: +c.top.toFixed(2) })),
    };
    TT.put(-46.5, -31.5, Math.PI); });
  const r = await ev(async () => {
    const G = game, D = G.rooms.desert, o = TT.o, THREE = await import('three'), K = await import('./src/game/kit.js'), out = {};
    const T = G.physics.terrain, H = (x, z) => T.heightAt(o.x + x, o.z + z);
    const meshes = []; D.group.traverse((q) => { if (q.isMesh && q.visible !== false) meshes.push(q); });
    const ray = new THREE.Raycaster(), down = (x, z, y0 = 4) => { ray.set(new THREE.Vector3(o.x + x, y0, o.z + z), new THREE.Vector3(0, -1, 0)); ray.far = 8; return ray.intersectObjects(meshes, false)[0] || null; };
    // 1 the quay ring: its floors (rays down, 0.7 m in from every edge: the copings are along them), the ground under
    //   it never over its top and water inside its faces, its four faces straight, the boat clear, walked by the keys
    const QM = await import('./src/game/desertquay2112.js'), Q = QM.FQ2112, FL = QM.FQ_LINES, coping = K.tm('stone', { color: '#e2dccf' });
    // (the arm is merged into a texture-array twin (its texture: the array and the face's layer); the ring's floor keeps
    //  its own material: the arm's coping stone, copied with polygonOffset)
    const tex = (h) => { if (!h) return null; const m = h.object.material, la = h.object.geometry.attributes.layer; return la ? (m.userData?.arr ?? '') + '#' + la.getX(h.face.a) : m.map?.uuid ?? null; };   // (a twin's texture: its array and the face's layer)
    const armHit = down(-81.5, -60), armTex = tex(armHit);
    // (DESERTAO-2212: shaded, the floor joins a texture-array batch: there its layer is the arm's coping stone's)
    const layerOf = (h) => h.object.geometry.attributes.layer?.getX(h.face.a), armLayer = armHit && layerOf(armHit);
    const all = (x, z) => { ray.set(new THREE.Vector3(o.x + x, 4, o.z + z), new THREE.Vector3(0, -1, 0)); ray.far = 8; return ray.intersectObjects(meshes, false); };
    let n = 0, onMat = 0, worst = 0, stood = 0, over = 0, layers = 0;
    for (const p of Q) for (let x = p.x0 + 0.7; x <= p.x1 - 0.7; x += 0.5) for (let z = p.z0 + 0.7; z <= p.z1 - 0.7; z += 0.5) {
      const hs = all(x, z); if (hs[0] && hs[0].point.y > p.top + 0.05) { stood++; continue; }   // (something standing on it: the pallet, a parapet)
      n++;
      // its one floor: the drawn surfaces from 0.5 m under its top to 5 cm over it, the ground's own (0.3 m under it) aside
      const L2 = hs.filter((h) => h.object.name !== 'terrain' && h.point.y > p.top - 0.5 && h.point.y < p.top + 0.05);
      if (L2.length !== 1) { layers++; continue; }
      const fm = L2[0].object.material; if (fm.polygonOffset && ((fm.map === coping.map && fm.color.equals(coping.color)) || (fm.userData?.arr && layerOf(L2[0]) === armLayer))) onMat++;   // (its own copy of the arm's coping stone, drawn over the ground) else if (!out.bad) out.bad = { m: L2[0].object.material.name, po: L2[0].object.material.polygonOffset, t: tex(L2[0]), armTex };
      worst = Math.max(worst, Math.abs(L2[0].point.y - p.top));
      over = Math.max(over, H(x, z) - p.top);
    }
    // the drawn ground under the floors, every 0.25 m to their edges: clearly under the top (DESERTPLAY: level with it, it flickered through)
    const terr = meshes.filter((q) => q.name === 'terrain'); let gnd = -9;
    for (const p of Q) for (let x = p.x0 + 0.05; x <= p.x1 - 0.05; x += 0.25) for (let z = p.z0 + 0.05; z <= p.z1 - 0.05; z += 0.25) { ray.set(new THREE.Vector3(o.x + x, 6, o.z + z), new THREE.Vector3(0, -1, 0)); ray.far = 12; const t = ray.intersectObjects(terr, false)[0]; if (t) gnd = Math.max(gnd, t.point.y - p.top); }
    // the yard's ramp (FERRYQUAY-2112h, i): the drawn ground beside it at the yard's own level (1.3; east, one straight
    // ramp down to the plaza's 0.3) up to the ring's wall; his feet on the drawn ramp; no slot behind the white blocks
    { const tY = (x, z) => { ray.set(new THREE.Vector3(o.x + x, 6, o.z + z), new THREE.Vector3(0, -1, 0)); ray.far = 12; return ray.intersectObjects(terr, false)[0]?.point.y ?? -9; };
      const R = FL.ramp, e = { n: 0, worst: 0, at: null }, feet = { n: 0, worst: 0, at: null }, slot = { n: 0, low: 9, at: null };
      const put = (q, d, at) => { q.n++; if (d > q.worst) { q.worst = +d.toFixed(3); q.at = at; } };
      for (let z = -72.4; z < FL.zO - 0.04; z += 0.2) { for (let x = -67.35; x <= -64; x += 0.25) { const y = down(x, z, 6)?.point.y ?? -9; if (y < 2) put(e, Math.abs(y - Math.max(0.3, Math.min(1.3, 1.3 - (x + 68) / 2))), [x, z]); }   // (over 2: the crane's foot)
        put(e, Math.abs(tY(-73.1, z) - 1.3), [-73.1, z]); }
      for (let x = R.x0 + 0.1; x < FL.xYard; x += 0.4) for (let z = R.z0 + 0.03; z < R.z1; z += 0.1) put(feet, Math.abs(G.physics.groundAt(o.x + x, o.z + z, 3) - (R.lo + (R.hi - R.lo) * (z - R.z0) / (R.z1 - R.z0))), [x, z]);
      for (let x = -79.6; x < R.x0; x += 0.15) for (let z = -70.35; z < FL.zO; z += 0.2) { slot.n++; const y = Math.min(down(x, z, 6)?.point.y ?? -9, G.physics.groundAt(o.x + x, o.z + z, 3)); if (y < slot.low) { slot.low = +y.toFixed(3); slot.at = [x, z]; } }
      out.yard = { e, feet, slot }; }
    const boat = D.d5.pieces.find((p) => p.name === 'harbourBoat');
    out.quay = { gnd: +gnd.toFixed(3), parts: Q.map((p) => p.id), n, stood, layers, onMat, bad: out.bad, worst: +worst.toFixed(3), over: +over.toFixed(3), armTex: !!armTex, armY: armHit && +armHit.point.y.toFixed(3) };
    if (Q.length) {
      // the ground inside the faces, 0.25 m from them: under the water (no bank)
      let wet = 0, dry = []; const wpt = [];
      for (let x = -78.5; x < FL.xE - 0.25; x += 1) wpt.push([x, FL.zN + 0.25]);
      for (let z = FL.zN + 0.5; z < FL.zS - 0.25; z += 1) wpt.push([FL.xE - 0.25, z]);
      for (let x = FL.xC + 0.25; x < FL.xE - 0.25; x += 1) wpt.push([x, FL.zS - 0.25]);
      for (let z = FL.zS + 0.25; z < FL.zE - 0.5; z += 1) wpt.push([FL.xC - 0.25, z]);   // (on down the channel's east quay)
      for (const [x, z] of wpt) { if (H(x, z) < -1.0) wet++; else dry.push([x, z, +H(x, z).toFixed(2)]); }
      out.wet = { n: wpt.length, wet, dry: dry.slice(0, 6) };
      // the faces: rays from the water at three heights, every metre, toward each face
      const faces = [];
      const shoot = (x, z, dx, dz) => { for (const y of [0.5, 1.2, 1.9]) { ray.set(new THREE.Vector3(o.x + x, y, o.z + z), new THREE.Vector3(dx, 0, dz)); ray.far = 1; const h = ray.intersectObjects(meshes, false)[0]; faces.push(h ? +(dx ? h.point.x - o.x : h.point.z - o.z).toFixed(3) : null); } };
      const F = { N: [], E: [], S: [], C: [] };
      for (let x = -77.5; x < FL.xE - 0.5; x += 1) { if (Math.abs(x - boat.x) < 2.2) continue; faces.length = 0;   // (not across the boat's bow)
        shoot(x, FL.zN + 0.3, 0, -1); F.N.push(...faces); }
      for (let z = FL.zN + 0.6; z < FL.zS - 0.5; z += 1) { faces.length = 0; shoot(FL.xE - 0.3, z, 1, 0); F.E.push(...faces); }
      for (let x = FL.xC + 0.6; x < FL.xE - 0.5; x += 1) { faces.length = 0; shoot(x, FL.zS - 0.3, 0, 1); F.S.push(...faces); }
      for (let z = FL.zS + 0.4; z < FL.zE - 0.5; z += 1) { faces.length = 0; shoot(FL.xC - 0.3, z, 1, 0); F.C.push(...faces); }
      const want = { N: FL.zN, E: FL.xE, S: FL.zS, C: FL.xC };
      out.face = Object.fromEntries(Object.entries(F).map(([k, v]) => [k, { n: v.length, miss: v.filter((q) => q == null).length, off: +Math.max(0, ...v.filter((q) => q != null).map((q) => Math.abs(q - want[k]))).toFixed(3) }]));
    }
    const KIT = (await import('./src/game/desert1812plan.js')).DESERT1812K_KIT, E = KIT.data().pieces.harbourBoat;
    let bow = Infinity; for (const kind of Object.keys(E.slots)) { const g = KIT.geometry('harbourBoat', kind), P2 = g.attributes.position; for (let i = 0; i < P2.count; i++) bow = Math.min(bow, P2.getZ(i)); }
    out.boat = { z: boat.z, bow: +(boat.z + bow).toFixed(2) };
    // (DESERTWALK: the ground 0.15 m east of the arm's face, along the berth, under the water: no sliver out of it; the
    //  FERRY board's two legs on one level)
    { const HB = await import('./src/game/desert1812/harbour.js'), A = HB.ARM, c = Math.cos(HB.ARM_RY); const dry = []; let n = 0;
      for (let z = -65; z < A.z1 - 1; z += 1) { n++; const x = A.x(z) + (A.w / 2 + 0.15) / c; if (H(x, z) > -0.5) dry.push([+x.toFixed(2), z, +H(x, z).toFixed(2)]); }
      out.armFace = { n, dry: dry.slice(0, 6), nd: dry.length };
      const b = HB.FERRY_D5.board, gl = (z) => G.physics.groundAt(o.x + b[0], o.z + z, 60), legs = [b[1] - 1.0, b[1] + 1.0].map((z) => +gl(z).toFixed(3));
      let bg = null; D.group.traverse((q) => { if (!bg && q.isGroup && Math.abs(q.position.x - b[0]) < 0.05 && Math.abs(q.position.z - b[1]) < 0.05) bg = q; });
      out.board = { legs, y: bg && +bg.position.y.toFixed(3), ground: legs.map((_, k) => +H(b[0], b[1] + (k ? 1.0 : -1.0)).toFixed(3)) }; }
    { const pl = D.d5.pieces.find((p) => p.name === 'harbourPallet'); out.pallet = pl && { z: pl.z, y: pl.y, moved: pl.moved }; }
    // by the keys: from the head's west end by the FERRY board, round the ring to its south side; up the yard's ramp; up from the
    // sand east of the ring
    TT.put(-81.6, -68.4, Math.PI / 2);   // (the head's west end: the FERRY board's sand is level below its face (FERRYQUAY-2112f))
    out.walk = TT.walk([[-79.5, -68.3], [-70, -67.8], [-56, -67.8], [-49.6, -64], [-49.6, -52], [-58, -49.6]]); out.wat = TT.here(); out.wclear = TT.clear();
    TT.put(-71.6, -72.6, Math.PI);
    out.ramp = TT.walk([[-71.4, -70.6], [-71.4, -68.2]]); out.rat = TT.here();
    // (up the ramp from the plaza onto the yard, north of the crane; from the yard's ramp onto the floor behind the blocks)
    TT.put(-64.5, -75.6, -Math.PI / 2); out.edge = TT.walk([[-68.6, -75.6]]); out.edat = TT.here();
    TT.put(-72.3, -68.6, -Math.PI / 2); out.back = TT.walk([[-75, -69.7]]); out.bat = TT.here();
    TT.put(-45.2, -60, -Math.PI / 2);
    out.east = TT.walk([[-49.4, -60]]); out.eat = TT.here();
    // (the channel's east quay: from the ring's south side down it, on its top; off its side down onto the town's paving)
    TT.put(-60, -49.6, Math.PI);
    out.chan = TT.walk([[-65.4, -48.5], [-65.4, -20]]); out.cat = TT.here();
    out.down = TT.walk([[-62.5, -25]]); out.dat = TT.here();
    // 3 the plaza's stair (its treads: the colliders 1.2 m either side of x −57.2 / −56.2, under 0.3 m deep)
    const st = G.physics.colliders.filter((c) => c.enabled !== false && c.type === 'box' && Math.abs(c.hw - 1.2) < 0.01 && c.hd < 0.3 && Math.abs(c.x - o.x + 56.7) < 0.6 && c.z - o.z > -73 && c.z - o.z < -66).sort((a, b) => b.z - a.z);
    out.stair = { x: st.length ? +(st[0].x - o.x).toFixed(2) : null, tops: st.map((c) => +c.top.toFixed(2)), buried: +Math.max(0, ...st.map((c) => { let g = -Infinity; for (const u of [-1.15, 0, 1.15]) for (const v of [-0.12, 0.12]) g = Math.max(g, H(c.x - o.x + u, c.z - o.z + v)); return g - c.top; })).toFixed(3) };
    const zf = st.length ? st[st.length - 1].z - o.z - 1.2 : -72.2;   // (before its foot)
    TT.put(-57.2, zf - 0.6, Math.PI);
    out.up = TT.walk([[-57.2, zf], [-57.2, -67.6]]); out.uat = TT.here();
    // 2 the ferry: the craft parked at each end of desert ⇄ Citadel (travelfilm.js vehicleOf: the films fly their twins)
    const craft = (g) => { if (!g) return null; const ms = []; g.traverse((q) => { if (q.isMesh) ms.push(q); }); const b = ms.find((q) => q.name === 'ferry2112'), e = ms.find((q) => q.name === 'ferry2112-emblem');
      const tri = ms.reduce((t, q) => t + (q.geometry.index ? q.geometry.index.count : q.geometry.attributes.position.count) / 3, 0);
      return { names: [...new Set(ms.map((q) => q.name || '-'))].slice(0, 8), body: b && b.geometry.uuid, mat: b && b.material.uuid, emblem: e && e.geometry.uuid, draws: ms.length, tri: Math.round(tri) }; };
    out.boats = { desert: craft(D.ferry?.group), citadel: craft(G.world?.ferry?.group) };
    // 4 the crane's quay
    out.crates = [[-71.57, -75.56], [-68.22, -76.99], [-69.79, -78.73]].map(([x, z]) => TT.cols(x, z, 0.9));
    // the crane's cab as drawn (its kit geometry through the placement's copy): near-black faces over 0.1 m², 0.2 m or more across (DESERTPLAY: a flat black block)
    { const KIT = (await import('./src/game/desert1812plan.js')).DESERT1812K_KIT, g = QM.fqKitGeometry('cargoCrane', 'metal', KIT.geometry('cargoCrane', 'metal')), P = g.attributes.position, C = g.attributes.color, I = g.index, V = THREE.Vector3;
      let n = 0; const m = I ? I.count : P.count; for (let t = 0; t < m; t += 3) { const id = [0, 1, 2].map((k) => (I ? I.getX(t + k) : t + k)); if (!id.every((i) => C.getX(i) < 0.05 && Math.abs(C.getX(i) - C.getZ(i)) < 0.02)) continue; const [a, b, c] = id.map((i) => new V().fromBufferAttribute(P, i)); const ar = b.clone().sub(a).cross(c.clone().sub(a)).length() / 2, edge = Math.max(a.distanceTo(b), b.distanceTo(c), c.distanceTo(a)); if (ar > 0.1 && 2 * ar / edge > 0.2) n++; }   // (not the jib's cable: a long thin face)
      out.craneBlack = n; }
    return out;
  });
  return { browser, page, ev, r };
}

// ---------------------------------------------------------------- the old (every switch), then the new
const OLD = '&ferryquay2112=old&doranboat2112=old&oddsteps2112=old&crates2112=old';
let S = await session(OLD);
const old = S.r;
await S.browser.close();
S = await session('');
const r = S.r;

check('1 the quay ring: four floors and the channel\'s east quay in the arm\'s own paving, one layer, level at 2.30 m (a ray down every 0.5 m: one drawn surface there, the arm\'s texture), the ground under them never over it; its drawn ground 0.25 m or more under them to their edges (no flicker)', r.quay.parts.length === 5 && r.quay.gnd <= -0.25 && r.quay.n > 300 && r.quay.layers === 0 && r.quay.onMat === r.quay.n && r.quay.worst < 0.015 && r.quay.over < 0.005 && r.quay.armTex, r.quay);
check('1 beside the yard\'s ramp up to the ring\'s wall, as drawn: west the yard\'s level, east one straight ramp down to the level plaza (within 0.03 m, no mound); his feet on the drawn ramp (within 4 cm); by the keys up the east one onto the yard', r.yard.e.n > 100 && r.yard.e.worst < 0.03 && r.yard.feet.n > 100 && r.yard.feet.worst < 0.04 && r.edge.r === 'arrived' && Math.abs(r.edat.y - 1.3) < 0.05, { edge: r.edge, edat: r.edat, e: r.yard.e, feet: r.yard.feet });
check('1 no pit at the ramp\'s west side: the ring\'s floor up to the white blocks\' backs, drawn and stood on at 2.3', r.yard.slot.n > 100 && r.yard.slot.low > 2.28 && r.back.r === 'arrived' && Math.abs(r.bat.y - 2.3) < 0.05, { ...r.yard.slot, back: r.back, bat: r.bat });
check('1 the basin\'s water to its faces: the ground 0.25 m inside each face under the water (no bank, no slope)', r.wet.n > 40 && r.wet.wet === r.wet.n, r.wet);
check('1 its four faces (the channel\'s on down its east quay) straight into the water (rays at three heights, every metre, within 2 cm of each line)', Object.values(r.face).every((f) => f.n > 10 && f.miss === 0 && f.off < 0.02), r.face);
check('1 the boat in the basin where it was (z −61.2), clear of the north face (0.2 m or more); the pallet on the ring\'s top (2.30), moved under 0.6 m (1.6 m from the original\'s spot)', Math.abs(r.boat.z + 61.2) < 0.01 && r.boat.bow > -66.5 + 0.2 && Math.abs(r.pallet.y - 2.3) < 0.02 && r.pallet.moved < 0.6, { boat: r.boat, pallet: r.pallet });
check('1 by the keys from the head\'s west end by the FERRY board round the ring to its south side, on its top; up the yard\'s ramp; up from the sand east of it; down the channel\'s east quay on its top and off it onto the town (1.85)', r.chan.r === 'arrived' && Math.abs(r.cat.y - 2.3) < 0.05 && r.down.r === 'arrived' && Math.abs(r.dat.y - 1.85) < 0.06 && r.walk.r === 'arrived' && Math.abs(r.wat.y - 2.3) < 0.05 && r.wclear < 0.03 && r.ramp.r === 'arrived' && Math.abs(r.rat.y - 2.3) < 0.05 && r.east.r === 'arrived' && Math.abs(r.eat.y - 2.3) < 0.05, { chan: r.chan, down: r.down, dat: r.dat, walk: r.walk, ramp: r.ramp, east: r.east });
check('2 one ferry on the route: the boat moored on Desert Island and the one at Citadel\'s pier the same model (one geometry, one material, the emblems)', !!r.boats.desert?.body && r.boats.desert.body === r.boats.citadel?.body && r.boats.desert.mat === r.boats.citadel.mat && !!r.boats.desert.emblem && r.boats.desert.emblem === r.boats.citadel.emblem, r.boats);
check('1 the arm\'s face over the berth: the ground 0.15 m out from it under the water, every metre (no sliver of ground at the waterline); the FERRY board on the level sand: both legs on one level with its foot, the sand under it not over it', r.armFace.n > 25 && r.armFace.nd === 0 && r.board.y != null && r.board.ground.every((g) => g <= r.board.y + 0.005) && r.board.legs.every((g) => Math.abs(g - r.board.y) < 0.01), { armFace: r.armFace, board: r.board });
const rises = r.stair.tops.map((t, i, A) => (i ? +(A[i - 1] - t).toFixed(3) : null)).slice(1);
check('3 the plaza\'s stair: ten treads from 2.3 down to 0.5, even 0.2 m rises, none under the bank', r.stair.tops.length === 10 && Math.abs(r.stair.tops[0] - 2.3) < 0.01 && Math.abs(r.stair.tops[9] - 0.5) < 0.01 && rises.every((d) => Math.abs(d - 0.2) < 0.01) && r.stair.buried < 0.01, { ...r.stair, rises });
check('3 by the keys up the stair from the plaza onto the quay (2.3)', r.up.r === 'arrived' && Math.abs(r.uat.y - 2.3) < 0.1, { up: r.up });
check('4 the crane\'s cab: no near-black face over 0.1 m² but the jib\'s cable (its counterweight and door in the cab\'s teal, its front window dark glass); ?ferryquay2112=old: the kit\'s black ones', r.craneBlack === 0 && old.craneBlack > 0, { now: r.craneBlack, old: old.craneBlack });
check('4 the crane\'s quay: one crate\'s collider on each of the three spots, no cube through it', r.crates.every((c) => c.length === 1 && Math.abs(c[0].hw - 0.83) < 0.01), r.crates);

check('5 ?ferryquay2112=old: no quay ring, the ground\'s bank under the brink as before (the boat where it was)', old.quay.parts.length === 0 && old.quay.n === 0 && Math.abs(old.boat.z + 61.2) < 0.01, { quay: old.quay, boat: old.boat });
check('5 ?oddsteps2112=old: the old five treads at x −56.2', old.stair.tops.length === 5 && Math.abs(old.stair.x + 56.2) < 0.01, old.stair);
check('5 ?crates2112=old: the cubes back on the spots (their four strips each with the crate)', old.crates.every((c) => c.length === 5), old.crates);
check('5 ?doranboat2112=old: the desert\'s old ferry (ferrySmall), Citadel\'s own build', !old.boats.desert?.body && old.boats.desert?.names.includes('ferry141') && !old.boats.citadel?.body && old.boats.citadel?.draws > 3, old.boats);
await S.browser.close();
done();
