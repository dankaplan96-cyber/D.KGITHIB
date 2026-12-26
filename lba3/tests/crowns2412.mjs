// CROWNS-2412 (row 536; the owner approved the four pairs, 24.12): the crowns of Citadel's round, fruit and tall trees and its
// bushes in soft tufts (src/game/crowns2412.js; ?crowns=old).
//   A  the shapes: of every one, near and far, no more triangles than the shape it stands for; no hole and no triangle that
//      two others share an edge with more than before; its outline within 6 cm outside the old one, all round (what stood
//      farther out before were branch tips and fruit), so the colliders and the camera's cores (world.js SIGHT) still fit
//   B  only Citadel's planting takes them: vegetation.js gives the other islands their trees as before; pines and palms too
//   C  in the game: all plants still one draw, one material with the plants' one picture (TEX-2612, src/game/green2612.js;
//      none with ?tex2612=old); on Low, Balanced and High, by the well and
//      behind the houses, no more triangles than the old shapes would have there
//   D  ?crowns=old: the old shapes stand; the colliders and the camera's cores are the same with both
// Automated runtime only: shapes and counts, no frame time. SERVE=1 node tests/crowns2412.mjs
import { launch, open, checker } from './lib/boot.mjs';
const { check, done } = checker({ info: 'always' });
const { browser, page } = await launch();
const ev = (f, a) => page.evaluate(f, a);

const read = () => ev(async () => {
  const G = game, K = await import('./src/game/kit.js'), V = await import('./src/game/vegetation.js'), C = await import('./src/game/crowns2412.js');
  const KIND = [['round', 3], ['fruit', 2], ['tall', 2], ['pine', 2], ['palm', 2], ['bush', 3]], L = [];
  for (const [k, n] of KIND) for (let v = 1; v <= n; v++) for (const l of [0, 1]) { const old = k === 'palm' ? V.palmGeometry(v, l) : V.treeGeometry(k, v, l); L.push({ k, id: `${k} ${v}${l ? ' far' : ''}`, l, old, now: k === 'palm' ? old : C.crownGeometry(k, v, l) }); }
  const tri = (g) => g.index.count / 3, edges = (g) => { const I = g.index.array, M = new Map(); for (let t = 0; t < I.length; t += 3) for (let q = 0; q < 3; q++) { const a = I[t + q], b = I[t + (q + 1) % 3], e = a < b ? a * 65536 + b : b * 65536 + a; M.set(e, (M.get(e) || 0) + 1); } return M; };
  // (the fruit are open half balls half sunk in the leaves: red over green, told apart by their colour)
  const red = (g, i) => g.attributes.color.getX(i) > g.attributes.color.getY(i) * 2.8;
  const holes = (g) => { let open = 0, over = 0; for (const [e, n] of edges(g)) { if (n > 2) over++; if (n === 1 && !red(g, Math.floor(e / 65536))) open++; } return [open, over]; };
  const reach = (g, d, fruit) => { const P = g.attributes.position; let m = -9; for (let i = 0; i < P.count; i++) if (fruit || !red(g, i)) m = Math.max(m, P.getX(i) * d[0] + P.getY(i) * d[1] + P.getZ(i) * d[2]); return m; };
  const shapes = L.map((s) => {
    const o = { id: s.id, tri: [tri(s.old), tri(s.now)], same: s.old === s.now }; if (o.same) return o;
    o.holes = [holes(s.old), holes(s.now)]; o.out = -9; o.finite = ['position', 'normal', 'color'].every((a) => s.now.attributes[a].array.every(Number.isFinite));
    for (let i = 0; i < 400; i++) { const y = 1 - 2 * (i + 0.5) / 400, w = i * 2.39996, q = Math.sqrt(1 - y * y), d = [q * Math.cos(w), y, q * Math.sin(w)]; o.out = Math.max(o.out, reach(s.now, d, false) - reach(s.old, d, true)); }
    o.out = +(o.out * 100).toFixed(1); return o;
  });
  // the one batch of the plants: its shapes in the planting's order, new or old
  const find = (w) => K.LOD_BATCHES.find((b) => { try { return L.every((s, i) => b.mesh.getGeometryRangeAt(i).indexCount === s[w].index.count); } catch { return false; } });
  const now = find('now'), old = find('old'), B = now || old, m = B?.mesh, counts = [];
  if (B) for (const q of ['low', 'balanced', 'high']) {
    G.settings.quality = q; G.settings.qualityAuto = false; G.settings.qualityChosenByHand = true; G.applySettings(); G.step(0.05);
    for (const [name, x, z] of [['the well', -39, -13], ['behind the houses', -50, 16]]) { B.update({ x, z }); const c = [0, 0]; for (const I of B.inst) { const s = L[I.near || I.lo < 0 ? I.hi : I.lo]; c[0] += tri(s.old); c[1] += tri(s.now); } counts.push({ q, name, map: m.material.map?.name || (m.material.map ? 'unnamed' : ''), old: c[0], now: c[1] }); }
  }
  const cyl = G.physics.colliders.filter((c) => c.type === 'cyl' && (c.sight || c.noStand && c.block)).map((c) => [c.x, c.z, c.r, c.camR, c.top, c.sight && [c.sight.r, c.sight.y0, c.sight.y1]].map((v) => JSON.stringify(v))).sort().join('\n');
  return { tex: (await import('./src/engine/tex2612.js')).TEX2612, on: C.CROWNS, stands: now ? 'now' : old ? 'old' : 'neither', plants: B?.inst.length, batches: K.LOD_BATCHES.filter((b) => b.mesh?.material === m?.material).length, shapes, counts, cyl, n: cyl.split('\n').length };
});

await open(page, '?nocine');
const N = await read(), made = N.shapes.filter((s) => !s.same);
check('A twenty shapes: round, fruit, tall, bush, near and far', made.length === 20 && N.shapes.filter((s) => s.same).every((s) => /pine|palm/.test(s.id)), made.length);
check('A none has more triangles than before', made.every((s) => s.tri[1] <= s.tri[0]), made.map((s) => `${s.id} ${s.tri.join('→')}`));
check('A no new hole, no worse edge, every number finite', made.every((s) => s.finite && s.holes[1][0] <= s.holes[0][0] && s.holes[1][1] <= s.holes[0][1]), made.filter((s) => s.holes[1].some(Boolean)).map((s) => [s.id, s.holes]));
check('A within 6 cm outside the old outline, all round', made.every((s) => s.out <= 6), Object.fromEntries(made.map((s) => [s.id, s.out])));
check(`C the plants stand in one draw, in the new shapes, ${N.tex ? "with the plants' one picture" : 'without a texture'}`, N.on && N.stands === 'now' && N.batches === 1 && N.counts.every((c) => (N.tex ? /green/.test(c.map) : !c.map)), { plants: N.plants, batches: N.batches, map: N.counts[0]?.map });
check('C no more triangles on Low, Balanced or High', N.counts.length === 6 && N.counts.every((c) => c.now <= c.old), N.counts.map((c) => `${c.q}, ${c.name}: ${c.old}→${c.now}`));

await open(page, '?nocine&crowns=old');
const O = await read();
check('D ?crowns=old: the old shapes stand', !O.on && O.stands !== 'neither' && O.shapes.every((s) => s.same) && O.plants === N.plants, { plants: O.plants });
check('B and D the other islands\' trees, the pines and the palms: as before, whatever the switch', O.shapes.every((s, i) => s.tri[0] === N.shapes[i].tri[0]));
check('D the same colliders and camera cores', N.n > 40 && O.cyl === N.cyl, { plants: N.n });
await browser.close();
done();
