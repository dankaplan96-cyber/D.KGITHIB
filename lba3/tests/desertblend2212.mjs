// DESERTBLEND-2212 (src/game/desertblend2212.js; docs/lba-maturity/DESERTBLEND-2212.md): Desert Island's rocks and palms from
// Blender. What is drawn changes; where he can go does not. Short, chapter 4 (base-07-dig), the island built as in play:
//   1  ring    the kit's rocks on every peak, none over 3.4 m; where he can stand beside it
//              (every 0.15 m) his feet are not in the drawn rock: nowhere over 0.25 m, over 3 cm in under 1 % of the places
//   2  spots   the two spotted rocks at their heights, inside their own colliders at his height; their spots' UVs there
//   3  palms   as many as before, each trunk's collider at its place and no wider; the crowns' heights within 12 %; the
//              oasis's crowns sway, its level still tints the leaves
//   4  solids  every collider of the island as with ?desertblend2212=old (only a palm's top may differ)
//   5  shading the baked shading darkens and never brightens; =old-ao leaves it out
//   6  walks   by the keys along the ring's plain and past the spotted rocks, Up held at both: out of them, and away
//   7  switch  =old-rocks, =old-palms each keep their own half; =old: the kit not fetched
//   8  far     the ring and the palms in batches of their own: whole near him, light from far off, the change-over without
//              a flicker on its line; none hidden; the fronds' colour with the pool; on Low light everywhere, changed in play
//              both ways, the kept shadows drawn again; a save loaded on Low; =old-ringfar, =old-palmfar, =old-low, ?nobatch
// SERVE=1 answers this checkout. Automated runtime only (headless Chromium).
import fs from 'node:fs';
import { launch, open, menu, done, checker } from './lib/boot.mjs';
import { KB_ROCKS } from '../src/game/keshbeach2412.js';
const { check } = checker({ info: 'always' });
const SAVE = JSON.parse(fs.readFileSync(new URL('./fixtures/campaign/base-07-dig.save.json', import.meta.url), 'utf8')).origins.flatMap((o) => o.localStorage).find((kv) => kv.name === 'lba3_save_v1').value;

async function session(q, preset = null) {
  const { browser, page } = await launch();
  const ev = (f, a) => page.evaluate(f, a), got = [];
  page.on('request', (r) => { if (/desertblend2212\.json/.test(r.url())) got.push(r.url()); });
  await open(page, '?nocine' + q); await ev(([v, p]) => { localStorage.setItem('lba3_save_v1', v); if (p) localStorage.setItem('sunshard_settings_v1', JSON.stringify({ quality: p, qualityAuto: false, qualityChosenByHand: true, qPicked: true, qv: 5 })); }, [SAVE, preset]); await open(page, '?nocine' + q); await menu(page, 'continue');
  await ev(async () => { P.settle(); await game.regions.buildAsync(['desert'], 'test');
    const G = game, D = G.rooms.desert, o = D.group.position, T = G.physics.terrain;
    window.TT = { o, B: await import('./src/game/desertblend2212.js'), M: await import('./src/game/desertrim2112.js'), T2: await import('./src/game/deserttown2.js'),
      H: (x, z) => T.heightAt(o.x + x, o.z + z),
      put: (x, z, a = 0) => { if (G.room !== D) G.enterRoom('desert', { x: o.x + x, z: o.z + z, a }, true); const h = G.hero; h.pos.set(o.x + x, G.physics.groundAt(o.x + x, o.z + z, 40), o.z + z); h.angle = a; h.vy = 0; h.onGround = true; if (G.camRig.lba) G.camRig.lba.init = false; P.settle(); },
      here: () => ({ x: +(G.hero.pos.x - o.x).toFixed(2), z: +(G.hero.pos.z - o.z).toFixed(2), y: +G.hero.pos.y.toFixed(2) }) };
    // the island's colliders, and the crowns at the oasis
    window.SOL = () => G.physics.colliders.filter((c) => Math.abs(c.x - o.x) < 150 && Math.abs(c.z - o.z) < 150).map((c) => [c.type, +(c.x - o.x).toFixed(2), +(c.z - o.z).toFixed(2), +(c.r ?? c.hw ?? 0).toFixed(3), +(c.hd ?? 0).toFixed(3), +(c.top ?? 0).toFixed(2)]);
    window.CROWNS = () => { const L = []; D.group.traverse((q) => { if (q.userData.keep && q.children[0]?.material?.name === 'palm142leaf') L.push(q); }); return L; }; });
  // the far batches as they stand (drawn once first), and the preset changed as the Settings menu does
  await ev(async () => { const G = game, D = G.rooms.desert, K = await import('./src/game/kit.js');
    window.DRAW = () => { const M = [D.blendFar?.ring?.mesh, D.blendFar?.palms?.mesh].filter(Boolean); for (const m of M) m.frustumCulled = false; G.renderer.render(); for (const m of M) m.frustumCulled = true; };   // (drawn though out of view: what was chosen shows only when it is drawn)
    window.FAR = () => { G.step(1 / 60); DRAW(); const F = D.blendFar || {}, n = (L) => L && [L.filter((q) => q.now === q.hi).length, L.filter((q) => q.now === q.lo).length], q = F.palms?.list, m = F.palms?.mesh; let sight = 0, plain = 0; D.group.traverse((o) => { if (o.name === 'blendSight') sight += o.layers.mask ? 1e6 : o.geometry.index.count / 3; if (o.isMesh && !o.isBatchedMesh && ['rimRock', 'palm142leaf'].includes(o.material?.name) && !o.parent.userData.keep) plain++; });
      return { ring: n(F.ring?.list), palms: n(q), heads: F.palms?.heads.map((h) => (h.head.geometry === h.hi ? 'whole' : 'light')).join(), hidden: q ? q.filter((i) => !m.getVisibleAt(i.id)).length : null, sight, plain, near: K.LOD_DETAIL.near }; };
    window.PRESET = async (q) => { G.settings.quality = q; G.settings.qualityAuto = false; G.settings.qualityChosenByHand = true; const d0 = G.shadowCache?.drop, S = G.shadowCache; let drops = 0; if (S) S.drop = function (...a) { drops++; return d0.apply(this, a); }; G.applySettings(); const low = q === 'low'; for (let i = 0; i < 400 && (K.LOD_DETAIL.near < 30) !== low; i++) { G.step(1 / 60); G.renderer.render(); await new Promise((r) => setTimeout(r, 25)); } G.step(1 / 60); if (S) delete S.drop; return { drops, ...FAR() }; }; });
  return { browser, ev, got };
}

let S = await session('');
const n = await S.ev(async () => {
  const G = game, D = G.rooms.desert, { B, M, T2, H } = TT, tris = (g) => (g.index ? g.index.count : g.attributes.position.count) / 3;
  const g = B.blendRing(H, 7, [1, 1, 1]), p = g.attributes.position, sol = D.rim.solids, out = (x, z) => Math.min(...sol.map((s) => Math.hypot(x - s.x, z - s.z) - s.r), ...M.SLOTS.map((s) => Math.max(s.x0 - x, x - s.x1, s.z0 - z, z - s.z1)));
  let hi = -9, spill = -9, at = null; const top = M.PEAKS.map(() => -9), V = [];
  for (let i = 0; i < p.count; i += 3) for (const [a, b, c] of [[1, 0, 0], [0, 1, 0], [0, 0, 1], [1 / 3, 1 / 3, 1 / 3], [0.5, 0.5, 0], [0, 0.5, 0.5], [0.5, 0, 0.5]]) V.push([0, 1, 2].map((k) => p.array[i * 3 + k] * a + p.array[i * 3 + 3 + k] * b + p.array[i * 3 + 6 + k] * c));
  for (const [x, y, z] of V) { hi = Math.max(hi, y); M.PEAKS.forEach(([a, b, , r], k) => { if (Math.hypot(x - a, z - b) < r * 0.9) top[k] = Math.max(top[k], y); }); const h = H(x, z); if (h > 0 && y > h + 0.2 && y < h + 1.8) { const d = out(x, z); if (d > spill) { spill = d; at = [x, y, z].map((v) => +v.toFixed(2)); } } }
  // his feet: the drawn ring over the floor wherever he can stand
  const THREE = await import('three'), mesh = new THREE.Mesh(g, new THREE.MeshBasicMaterial({ side: THREE.DoubleSide })), ray = new THREE.Raycaster(), Ph = G.physics, feet = { n: 0, over: 0, worst: 0, at: null };
  for (let x = -130; x <= -87; x += 0.15) for (let z = -92; z <= -28; z += 0.15) { if (M.rimIn(x, z) < -0.7 || H(x, z) < 0.25) continue; const y = Ph.groundAt(TT.o.x + x, TT.o.z + z, 40); if (Ph.blockedAt(TT.o.x + x, TT.o.z + z, y, 0.4) || Ph.terrain.slopeAt(TT.o.x + x, TT.o.z + z) > 1.1) continue; feet.n++;
    ray.set(new THREE.Vector3(x, 9, z), new THREE.Vector3(0, -1, 0)); const h = ray.intersectObject(mesh, false)[0], s = h ? h.point.y - y : -9; if (s > 0.03) feet.over++; if (s > feet.worst) { feet.worst = +s.toFixed(2); feet.at = [+x.toFixed(2), +z.toFixed(2)]; } }
  const spots = T2.ROCKS.map((q) => { const e = B.blendSpotted(q.k, [1, 1, 1]), v = e.attributes.position; e.computeBoundingBox(); const y0 = H(q.x, q.z), mine = D.dt2.solids.filter((s) => s.id === 'rock' && Math.hypot(s.x - q.x, s.z - q.z) < 2.2); let far = -9;
    for (let i = 0; i < v.count; i++) { const y = v.getY(i); if (y > 0.05 && y < 1.8) far = Math.max(far, Math.min(...mine.map((s) => Math.hypot(q.x + v.getX(i) - s.x, q.z + v.getZ(i) - s.z) - s.hw))); }
    return { h: +e.boundingBox.max.y.toFixed(2), want: q.h, far: +far.toFixed(2), tris: tris(e), uv: !!e.attributes.uv, y0 }; });
  const lum = (e) => { const c = e.attributes.color; let s = 0; for (let i = 0; i < c.array.length; i++) s += c.array[i]; return s / c.array.length; };
  const K = B.BLEND_KIT, shade = Object.keys(K.data().pieces).filter((k) => /^palm(Dry)?[ABC]$/.test(k)).map((k) => { const v = +k.slice(-1).replace(/[ABC]/, (q) => 'ABC'.indexOf(q)), N = B.blendPalm(v, /Dry/.test(k)); return [k, +(lum(N.fronds) / lum(K.geometry(k, 'cloth'))).toFixed(2), tris(N.trunk) + tris(N.fronds), +N.top.toFixed(2)]; });
  const c0 = CROWNS().map((q) => q.rotation.x); G.step(1.1); const c1 = CROWNS().map((q) => q.rotation.x);
  D.oasis.setLevel(1); const wet = CROWNS()[0]?.children[0].material.color.getHexString(); D.oasis.setLevel(0.15); const dry = CROWNS()[0]?.children[0].material.color.getHexString();
  return { ring: { rocks: K.data().ring.length, tris: tris(g), hi: +hi.toFixed(2), low: M.PEAKS.map(([a, b, y], k) => [a, b, y, +top[k].toFixed(2)]).filter((q) => q[3] < q[2] - 0.35 || q[3] > 3.4), spill: +spill.toFixed(2), at }, feet, spots, shade, sway: c0.length && c1.some((v, i) => Math.abs(v - c0[i]) > 0.002), crowns: c0.length, wet, dry, sol: SOL() };
});
const { sol: solN, ...show } = n; console.log('INFO', JSON.stringify(show));
check('1 a rock on every peak at its height (0.35 m), none over 3.4 m', n.ring.low.length === 0 && n.ring.hi < 3.4, n.ring);
check('1 his feet beside the ring: not in its rock (0.25 m at most, over 3 cm in under 1 % of the places he can stand)', n.feet.n > 1500 && n.feet.worst < 0.25 && n.feet.over < n.feet.n * 0.01, n.feet);
check('2 the spotted rocks: their heights (5 %), inside their colliders at his height (0.35 m), their spots\' UVs', n.spots.every((s) => Math.abs(s.h / s.want - 1) < 0.05 && s.far < 0.35 && s.uv), n.spots);
check('3 the oasis\'s crowns sway, and its level tints the leaves', n.sway && n.crowns === 3 && n.wet !== n.dry, { sway: n.sway, crowns: n.crowns, wet: n.wet, dry: n.dry });
check('5 the baked shading: every palm\'s fronds darker for it, none black', n.shade.length === 6 && n.shade.every(([, k]) => k < 0.97 && k > 0.55), n.shade);

const f = await S.ev(async () => { const G = game, D = G.rooms.desert, F = D.blendFar, { FAR: L } = TT.B, r = F.ring.list, out = {}, tri = (m, L, k) => L.reduce((a, q) => a + m.getGeometryRangeAt(q[k]).indexCount / 3, 0), at = (x, z) => { TT.put(x, z, 0); G.step(0.4); return FAR(); };
  out.tris = { whole: tri(F.ring.mesh, r, 'hi'), light: tri(F.ring.mesh, r, 'lo'), palm: Math.max(...['fronds', 'trunk'].map((k) => Math.max(...F.palms.list.filter((q) => q.k === k).map((q) => F.palms.mesh.getGeometryRangeAt(q.lo).indexCount / 3)))) };
  out.near = at(-104, -54); out.away = at(60, 20); out.wrong = F.palms.list.filter((q) => { const d = Math.min(q.d(G.hero.pos.x - TT.o.x, G.hero.pos.z - TT.o.z), q.d(G.camera.position.x - TT.o.x, G.camera.position.z - TT.o.z)); return (d < L.palm && q.now !== q.hi) || (d > L.palm + L.OUT && q.now !== q.lo); }).length;
  // to and fro over the line, 1.5 m each way: one change and no more
  const h = G.hero.pos, d = () => r[0].d(h.x - TT.o.x, h.z - TT.o.z); const LB = (await import('./src/game/kit.js')).LOD_BATCHES; let was = null, n = 0; TT.put(-38, -85, 0); const x0 = h.x; for (let i = 0; i < 40; i++) { let x = x0; h.x = x; for (let k = 0; k < 80 && d() < L.ring + (i % 2 ? 1.5 : 4.5); k++) h.x += 0.25; h.vy = 0; for (const B of LB) B.update(h); G.camera.position.set(h.x + 9, h.y + 4, h.z); G.camera.updateMatrixWorld(true); DRAW(); const w = r[0].now === r[0].hi; if (was !== null && w !== was) n++; was = w; } out.flips = n; const seen = (dd) => { h.x = x0; for (let k = 0; k < 160 && d() < dd; k++) h.x += 0.25; G.camera.position.set(h.x + 9, h.y + 4, h.z); G.camera.updateMatrixWorld(true); for (const B of LB) B.update(h); DRAW(); return [+d().toFixed(1), r[0].now === r[0].hi]; }; out.line = [seen(L.ring - 6), seen(L.ring + L.OUT + 2), seen(L.ring + 3), seen(L.ring - 1)];
  const leaf = CROWNS()[0].children[0].material.color, c = F.palms.mesh, col = () => { const v = leaf.clone(); return F.palms.list.filter((q) => q.k === 'fronds').every((q) => { c.getColorAt(q.id, v); return Math.abs(v.r - leaf.r) + Math.abs(v.b - leaf.b) < 1e-4; }); };
  D.oasis.setLevel(1); out.wet = col(); D.oasis.setLevel(0.15); out.dry = col();
  at(-60, 47); out.low = await PRESET('low'); out.high = await PRESET('high'); return out; });
check('8 the ring and the palms: whole near him, light from far off, none hidden', f.near.ring[0] === 6 && f.away.ring[1] === 6 && f.near.palms[0] > 0 && f.away.palms[1] > 0 && f.wrong === 0 && f.near.hidden === 0 && f.near.plain === 0 && f.tris.whole >= 13112 && f.tris.light < 4000 && f.tris.palm < 280, f);
check('8 to and fro on the change-over\'s line: no flicker; the fronds take the pool\'s colour', f.flips <= 1 && f.line.map((q) => q[1]).join() === 'true,false,false,true' && f.wet && f.dry, { flips: f.flips, line: f.line, wet: f.wet, dry: f.dry });
check('8 Low picked in play: every one light, the shadows drawn again; High again: whole again', f.low.ring[0] === 0 && f.low.palms[0] === 0 && f.low.heads === 'light,light,light' && f.low.drops > 0 && f.high.ring[1] + f.high.ring[0] === 6 && f.high.palms[0] > 0 && f.high.heads === 'whole,whole,whole' && f.high.drops > 0, { low: f.low, high: f.high });

const w = await S.ev(() => { const G = game, h = G.hero, o = TT.o, out = []; let k = 0;
  const go = (x, z) => P.go(o.x + x, o.z + z, { tol: 0.6, maxT: 50 }).r;
  TT.put(-88, -40); const way = [[-101, -52], [-113, -61], [-119, -72], [-118, -83]].map(([x, z]) => go(x, z));
  for (const [x, z] of [[-104, -46.5], [-109, -51], [-112, -56], [-117, -72], [-118.5, -78], [-118.5, -84]]) { TT.put(x, z, -Math.PI / 2); for (let i = 0; i < 6; i++) { h.angle = -Math.PI / 2; P.holdFor(i === 2 ? ['ArrowUp', 'Space'] : ['ArrowUp'], 0.35); } P.release?.(); P.settle(); const a = TT.here(); k++; if (TT.M.rimIn(a.x, a.z) > 0.75 || go(x + 2, z - 1) !== 'arrived') out.push(['ring', x, z, a]); }
  for (const q of TT.T2.ROCKS) for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4, x = q.x + Math.sin(a) * 3.6, z = q.z + Math.cos(a) * 3.6; if (G.physics.blockedAt(o.x + x, o.z + z, G.physics.groundAt(o.x + x, o.z + z, 40), 0.4) || Math.abs(TT.H(x, z) - TT.H(q.x, q.z)) > 0.6) continue;
    TT.put(x, z, a + Math.PI); for (let j = 0; j < 6; j++) { h.angle = a + Math.PI; P.holdFor(['ArrowUp'], 0.35); } P.release?.(); P.settle(); const e = TT.here(); k++; const inn = game.rooms.desert.dt2.solids.filter((s) => s.id === 'rock').some((s) => Math.hypot(e.x - s.x, e.z - s.z) < s.hw - 0.05); if (inn || go(x, z) !== 'arrived') out.push(['spot', q.k, i, e]); }
  return { way, k, out }; });
check('6 the plain walked past the ring; Up (and a jump) at the ring and at the spotted rocks: out of them, and away again', w.way.every((r) => r === 'arrived') && w.k >= 12 && w.out.length === 0, w);
await S.browser.close();

S = await session('&desertblend2212=old');
const o = await S.ev(() => { let far = 0; return { sol: SOL(), kit: !!TT.B.BLEND_KIT.data(), rocks: !!TT.B.blendRing(TT.H, 7, [1, 1, 1]), palm: !!TT.B.blendPalm(0), crowns: CROWNS().length, far }; });
check('7 ?desertblend2212=old: the kit not fetched, no new rock or palm', S.got.length === 0 && !o.kit && !o.rocks && !o.palm && o.crowns === 3, { got: S.got, ...o, sol: o.sol.length });
await S.browser.close();
// (KESHBEACH-2412: the two rocks on the old pier's ramp are stones of this kit, so without it they and their solids are not there; keshbeach2412.mjs holds them)
const own = solN.filter((s) => s[0] === 'cyl' && KB_ROCKS.some((q) => q.x === s[1] && q.z === s[2])), solK = solN.filter((s) => !own.includes(s));
const diff = []; if (own.length !== KB_ROCKS.length) diff.push(['the ramp\'s two', own]); if (o.sol.length !== solK.length) diff.push(['count', o.sol.length, solK.length]);
let tops = 0; o.sol.forEach((a, i) => { const b = solK[i] || []; if (a.slice(0, 5).some((v, k) => v !== b[k])) diff.push([a, b]); else if (a[5] !== b[5]) { if (a[0] === 'cyl' && a[3] < 0.36 && Math.abs(b[5] - a[5]) < 0.12 * 7) tops++; else diff.push([a, b]); } });
check('4 every collider of the island where and as wide as it was (a palm\'s top within 12 %)', diff.length === 0 && tops >= 20, { n: solN.length, palms: tops, diff: diff.slice(0, 6), more: diff.length });

for (const [q, rocks, palms, ao] of [['old-rocks', false, true, true], ['old-palms', true, false, true], ['old-ao', true, true, false]]) {
  S = await session('&desertblend2212=' + q);
  const r = await S.ev(() => { const B = TT.B, N = B.blendPalm(0), K = B.BLEND_KIT; let same = null; if (N) { const a = N.fronds.attributes.color.array, b = K.geometry('palmA', 'cloth').attributes.color.array; same = a.every((v, i) => v === b[i]); } return { rocks: !!B.blendRing(TT.H, 7, [1, 1, 1]), palms: !!N, same }; });
  check(`7 ?desertblend2212=${q}: only its own part`, r.rocks === rocks && r.palms === palms && (r.same === null || r.same === !ao), r);
  await S.browser.close();
}
for (const [q, p, ok] of [['', 'low', (r) => r.ring[0] === 0 && r.palms[0] === 0], ['&desertblend2212=old-low', 'low', (r) => r.palms[0] > 0], ['&desertblend2212=old-ringfar', null, (r) => !r.ring && r.palms && r.plain > 0], ['&desertblend2212=old-palmfar', null, (r) => r.ring && !r.palms && r.plain > 0], ['&nobatch', null, (r) => !r.ring && !r.palms && r.plain > 1]]) {
  S = await session(q, p); const r = await S.ev(() => { TT.put(-60, 47); game.step(0.4); return FAR(); });
  check(`8 ${q || 'the save'}${p ? ' loaded on ' + p : ''}: ${{ '': 'light everywhere', '&nobatch': 'no batches, as before' }[q] || 'its own part as before'}`, ok(r), r);
  await S.browser.close();
}
done();
