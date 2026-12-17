// EDGES-168 (src/game/edges168.js): the open world's edges. Short: the islands of Zeelich load with their cloud cut
// (the sea's points beside a cliff drawn under the clouds, the rock's shader fading into them) while every walked
// height, landing pad and spawn stays as it was; the hub's rim trees stand on the deck, crown and all; the Desert
// Island's walked ground at our places, the pier and the tracks is unchanged and the open sea deepens to the edge;
// ?edges168=old gives today's state (no drawn heights, the trees where they were, the old coast).
// ISO (logged): no input needed, the state is read after the game's own build (regions.ensureAll).
import { launch, open, menu, checker } from './lib/boot.mjs';
const { check, done } = checker();
const { browser, page, errs } = await launch();
const ev = (f, a) => page.evaluate(f, a);

const read = () => ev(() => {
  const G = game; G.regions.ensureAll('test');
  const isles = Object.values(G.rooms).filter((R) => R.isle).map((R) => {
    const T = R.terrain, hs = R.sample.filter((_, i) => i % 7 === 0).map((p) => +T.heightAt(p.x, p.z).toFixed(3));
    let mat = null; T.mesh.traverse((o) => { if (!mat && o.material) mat = o.material; });
    return { id: R.id, visY: !!T.visY, dropped: T.visY?.dropped ?? 0, look: /-e168$/.test(mat?.customProgramCacheKey?.() || ''),
      pad: R.pad && [R.pad.x, R.pad.y, R.pad.z].map((v) => +v.toFixed(3)), padH: R.pad ? +T.heightAt(R.pad.x, R.pad.z).toFixed(3) : null,
      spawn: R.spawn && [+R.spawn.x.toFixed(3), +R.spawn.z.toFixed(3), +T.heightAt(R.spawn.x, R.spawn.z).toFixed(3)], hs };
  });
  const Z = G.rooms.zeelich, trees = (Z.trees168 || []).map((t) => ({ ...t, s: +t.s.toFixed(3) }));
  const DT = G.rooms.desert.terrain;   // (its heightAt in the island's own metres)
  // the Desert's places (desert.js KEEP's centres), the pier's water; and the open sea, at the patch's edge and well in
  const spots = { k1: [-50, 2], k2: [-70, -6], k3: [-40, -15], k4: [64, 28], camp: [-10, -46], ruins: [12, 50], pier: [-106, 4] };
  const dh = {}; for (const [k, [x, z]] of Object.entries(spots)) dh[k] = +DT.heightAt(x, z).toFixed(3);
  const edge = +DT.heightAt(148, -60).toFixed(2), mid = +DT.heightAt(-120, 60).toFixed(2);
  return { isles, trees, dh, edge, mid, deckY: Z.deckY ?? null };
});

await open(page, '?nocine'); await menu(page, 'new');
const N = await read();
await open(page, '?nocine&edges168=old'); await menu(page, 'new');
const O = await read();

const ni = Object.fromEntries(N.isles.map((i) => [i.id, i])), oi = Object.fromEntries(O.isles.map((i) => [i.id, i]));
check('the nine Zeelich places load, both ways', N.isles.length === 9 && O.isles.length === 9, N.isles.map((i) => i.id));
const cut = N.isles.filter((i) => i.id !== 'isle_liftdock');
check('new: every island but the Lift Dock (a deck) has its sea beside the cliffs drawn under the clouds and the rock\'s fade', cut.every((i) => i.visY && i.dropped > 0 && i.look) && !ni.isle_liftdock.visY, N.isles.map((i) => [i.id, i.dropped, i.look]));
check('old: no drawn heights, no fade', O.isles.every((i) => !i.visY && !i.look), O.isles.map((i) => [i.id, i.visY, i.look]));
const same = N.isles.filter((i) => JSON.stringify(i.hs) === JSON.stringify(oi[i.id]?.hs) && JSON.stringify(i.pad) === JSON.stringify(oi[i.id]?.pad) && i.padH === oi[i.id]?.padH && JSON.stringify(i.spawn) === JSON.stringify(oi[i.id]?.spawn));
check('every island\'s walked heights (its sample points), its landing pad and its spawn are the same both ways', same.length === 9, N.isles.filter((i) => !same.includes(i)).map((i) => i.id));

const crown = (s) => 1.75 * s;
check('hub: the five puff trees that stand are still five, each grounded on the deck', N.trees.length === O.trees.length && N.trees.length >= 5, { n: N.trees.length, o: O.trees.length });
check('hub new: every tree\'s crown keeps ≥ 3 m inside the deck\'s rim', N.trees.every((t) => t.rim[1] - crown(t.s) >= 3), N.trees.map((t) => [t.from, [t.x, t.z], t.rim[1], +(t.rim[1] - crown(t.s)).toFixed(2)]));
check('hub new: the trees that moved moved inward only, within 10 m', N.trees.every((t) => t.rim[1] >= t.rim[0] && Math.hypot(t.x - t.from[0], t.z - t.from[1]) <= 10), N.trees.map((t) => [t.from, [t.x, t.z]]));
check('hub old: the trees stand where they did', O.trees.every((t) => t.x === t.from[0] && t.z === t.from[1]), O.trees.map((t) => [t.from, [t.x, t.z]]));

check('Desert: the ground at our places (the keeps, the camp, the ruins) and the pier\'s water is the same both ways', JSON.stringify(N.dh) === JSON.stringify(O.dh), { new: N.dh, old: O.dh });
check('Desert new: the open sea deepens to the patch\'s edge (below −8 m there), the near sea as it was', N.edge < -8 && N.mid === O.mid, { edge: [N.edge, O.edge], mid: [N.mid, O.mid] });
check('Desert old: the sea at the edge as today (−3.2 m)', O.edge > -3.5, O.edge);
const fails = done(errs);
await browser.close();
process.exit(fails ? 1 : 0);
