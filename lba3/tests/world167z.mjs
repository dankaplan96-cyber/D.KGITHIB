// WORLD-167z (src/game/world167.js, docs/lba-maturity/WORLD-167z.md): Zeelich's isles in order against the original's
// layout. A short check, both worlds in one run (new, then ?world167=old): each fixed spot is there and grounded (the
// height of what is drawn over it, a ray down through the isle's meshes), and nothing of the way is lost: from where he
// lands on each isle, the doors, the lift's lever and front, the mine's spots he reached before he still reaches (a flood
// fill of where he walks and drops, tests/lib/upfill.js); the landing spot and the pad do not move. ?world167=old shows
// the old state at every spot.
//   SERVE=1 node tests/world167z.mjs
import { launch, open, menu, checker } from './lib/boot.mjs';
import { fileURLToPath } from 'node:url';
const { check, done } = checker();
const { browser, page } = await launch();
page.setDefaultTimeout(900000);
const UF = fileURLToPath(new URL('./lib/upfill.js', import.meta.url));
// local metres per isle: the spots whose drawn height is read
const SPOTS = {
  otringal: { seat: [-4.98, 2.24], seat2: [-8.78, -34.72], drum4: [48.75, -50.6], drum3: [57.4, -53.98], lane: [51.1, -50.6] },
  platform: { lane: [21.5, -41.6], pile: [-21.03, 33.65], chapelJar: [42.4, 37.24], chapelJar2: [38.39, 37.24] },
  liftdock: { legW: [-7.65, 0.0], legE: [-0.01, 5.3], deck: [-9.5, 4.0] },
  undergas: { dropped: [10.1, -13.61], kept: [19.51, -1.4] },
  knartas: { jars: [-13.3, -28.1], jars2: [-12.2, -28.65], hut: [33.44, -33.05], barge: [-33.31, -27.93] },
};
const probe = (isle) => page.evaluate(async ([isle, spots]) => {
  const THREE = await import('three');
  const G = game, id = 'isle_' + isle, R = G.regions.ensure(id, 'test'), c = G.regions.centreOf(id);
  G.enterRoom(id, null, true, true); G.state = 'play'; for (let i = 0; i < 10; i++) G.frame(1 / 60, false);
  R.group.updateMatrixWorld(true);
  // (hidden ones too: a batch's cells are culled to the camera's view)
  const meshes = []; R.group.traverse((o) => { if (o.isMesh && o.material && !o.material.transparent) meshes.push(o); });
  const rc = new THREE.Raycaster();
  const top = (x, z) => { rc.set(new THREE.Vector3(c.x + x, 90, c.z + z), new THREE.Vector3(0, -1, 0)); const h = rc.intersectObjects(meshes, false)[0]; return h ? +h.point.y.toFixed(2) : null; };
  const tops = Object.fromEntries(Object.entries(spots).map(([k, [x, z]]) => [k, top(x, z)]));
  // (the jars: what he stands on there (a jar under 1.2 m is stood on), and the plan's own list of them)
  const stand = (x, z) => +G.physics.groundAt(c.x + x, c.z + z, 60).toFixed(2);
  if (isle === 'knartas') { tops.jarsOn = stand(-13.3, -28.1); tops.jars2On = stand(-12.2, -28.65); }
  const Z0 = await import('/src/game/zislands.js'), jarsAt = (x, z) => Z0.planOf(isle).A.decor.filter((o) => o.shape === 'jar' && Math.hypot(o.x - x, o.z - z) < 0.2).length;
  if (isle === 'undergas') { tops.droppedJars = jarsAt(10.1, -13.61); tops.keptJars = jarsAt(19.51, -1.4); }
  const mine = Z0.planOf(isle)?.P?.items?.find((it) => it.kind === 'mineMouth');
  if (mine) { const s = Math.sin(mine.ry), co = Math.cos(mine.ry), lx = 0.4, lz = -0.6; tops.vent = top(mine.x + co * lx + s * lz, mine.z - s * lx + co * lz); }
  // the places he must reach: the doors, the lift's lever and front, the Wannies' mine spots
  const goals = [];
  for (const d of R.shutDoors || []) goals.push({ n: 'door ' + d.id, x: d.x, z: d.z });
  if (R.lift) { goals.push({ n: 'lift lever', ...R.lift.lever }); goals.push({ n: 'lift front', x: R.lift.front.x, z: R.lift.front.z }); }
  const pts = (o, n, k = 0) => { if (!o || typeof o !== 'object' || k > 2) return; if (typeof o.x === 'number' && typeof o.z === 'number') goals.push({ n, x: o.x, z: o.z }); else for (const [kk, v] of Object.entries(o)) pts(v, n + '.' + kk, k + 1); };
  pts(R.wannie, 'wannie');
  const sp = R.spawn, y = G.physics.groundAt(sp.x, sp.z, (sp.y ?? 40) + 2);
  const box = { x0: c.x - 75, x1: c.x + 75, z0: c.z - 75, z1: c.z + 75 };
  const { node } = UF.fill([{ x: sp.x, y, z: sp.z }], { cell: 0.6, box, jump: false, drop: true, ox: box.x0, oz: box.z0 });
  const cells = [...node.values()];
  // (Otringal's high town, which the landing's fill does not reach (no way up but the steps it does not climb): a
  //  second fill from the clinic's door, for the court's doors and the clinic's lane beside the moved drum)
  const door = isle === 'otringal' && (R.shutDoors || []).find((d) => d.id === 'otringal-52--60');
  if (door) { const b2 = { x0: door.x - 25, x1: door.x + 25, z0: door.z - 25, z1: door.z + 25 }; cells.push(...UF.fill([{ x: door.x, y: G.physics.groundAt(door.x, door.z, 40), z: door.z }], { cell: 0.3, box: b2, jump: false, drop: true, ox: b2.x0, oz: b2.z0 }).node.values()); }
  const reached = goals.filter((g) => cells.some((n) => Math.hypot(n.x - g.x, n.z - g.z) < 0.9)).map((g) => g.n);
  const laneCells = cells.filter((n) => isle === 'otringal' && n.x > c.x + 50.2 && n.x < c.x + 52.0 && n.z > c.z - 51.6 && n.z < c.z - 49.6).length;
  return { tops, reached, goals: goals.length, cells: cells.length, laneCells, spawn: [+(sp.x - c.x).toFixed(2), +(sp.z - c.z).toFixed(2)], pad: R.pad ? [+(R.pad.x - c.x).toFixed(2), +(R.pad.z - c.z).toFixed(2)] : null };
}, [isle, SPOTS[isle]]);
const world = async (q) => {
  await open(page, '?nocine' + q); await menu(page, 'new');
  await page.addScriptTag({ path: UF });
  const out = {};
  for (const isle of Object.keys(SPOTS)) { out[isle] = await probe(isle); console.log(q || '(new)', isle, JSON.stringify({ ...out[isle], reached: out[isle].reached.length })); }
  return out;
};
const N = await world(''), O = await world('&world167=old');

// every isle: the landing and the pad where they were; nothing reached before is out of reach now
for (const isle of Object.keys(SPOTS)) {
  const n = N[isle], o = O[isle], lost = o.reached.filter((g) => !n.reached.includes(g));
  check(`${isle}: the landing spot and the pad unchanged`, JSON.stringify(n.spawn) === JSON.stringify(o.spawn) && JSON.stringify(n.pad) === JSON.stringify(o.pad), { new: [n.spawn, n.pad], old: [o.spawn, o.pad] });
  check(`${isle}: every door / lift / mine spot reached before is reached (${n.reached.length} of ${n.goals} now, ${o.reached.length} of ${o.goals} before)`, lost.length === 0, { lost });
}
const t = (isle, k, W = N) => W[isle].tops[k];
// 1. Otringal's benches: level stone seats 0.49 m over the plaza (were rocks)
check('Otringal: the plaza\'s bench is a level seat 0.49 m up (12.71 + 0.49); old: the rock', Math.abs(t('otringal', 'seat') - 13.2) < 0.08 && Math.abs(t('otringal', 'seat', O) - 13.2) > 0.1, [t('otringal', 'seat'), t('otringal', 'seat', O)]);
check('Otringal: the west terrace\'s bench too (18.89 + 0.49)', Math.abs(t('otringal', 'seat2') - 19.38) < 0.08, [t('otringal', 'seat2'), t('otringal', 'seat2', O)]);
// 2. the palace drums: 8.15 m with their caps, the clinic's lane open beside the moved one
check('Otringal: the palace drum against the clerk\'s house stands 8 m over the court (28.42); old: nothing there', t('otringal', 'drum4') > 33.5 && t('otringal', 'drum4', O) < 30, [t('otringal', 'drum4'), t('otringal', 'drum4', O)]);
check('Otringal: the drum in the east pocket (was a 1.5 m spike) is drawn', t('otringal', 'drum3') > 33.5 && t('otringal', 'drum3', O) < 30, [t('otringal', 'drum3'), t('otringal', 'drum3', O)]);
check('Otringal: the clinic\'s lane beside it walkable 1.8 m wide (cells reached in x 50.2..52.0)', N.otringal.laneCells >= 12, [N.otringal.laneCells, O.otringal.laneCells]);
// 3. the mine's north face: the vent out of the mound
check('Platform: the mine\'s vent pipe over the mound (old: the mound\'s top)', N.platform.tops.vent > O.platform.tops.vent + 0.8, [N.platform.tops.vent, O.platform.tops.vent]);
// 4./8. the Platform: the lane's sliver gone, the chapel's hanging jars gone, the piles in the gas
check('Platform: the pad\'s lane clear of the tower\'s hanging sliver (ground, was 22.7 m)', t('platform', 'lane') < 8 && t('platform', 'lane', O) > 20, [t('platform', 'lane'), t('platform', 'lane', O)]);
check('Platform: no jar hanging over the chapel\'s court (were 5-6 m tall, up to 14 m)', ['chapelJar', 'chapelJar2'].every((k) => t('platform', k) < 7 && t('platform', k, O) > 9), [t('platform', 'chapelJar'), t('platform', 'chapelJar', O), t('platform', 'chapelJar2'), t('platform', 'chapelJar2', O)]);
check('Platform: the pile off the west shore stands to the original\'s top (3.73 m)', Math.abs(t('platform', 'pile') - 3.76) < 0.2, [t('platform', 'pile'), t('platform', 'pile', O)]);
check('Undergas: the jar on the hilltop left out, the yard\'s jars kept (the plan\'s jars there)', t('undergas', 'droppedJars') === 0 && t('undergas', 'droppedJars', O) === 1 && t('undergas', 'keptJars') === 1 && t('undergas', 'keptJars', O) === 1, [t('undergas', 'droppedJars'), t('undergas', 'droppedJars', O), t('undergas', 'keptJars')]);
// 5. the Lift Dock's legs
check('Lift Dock: the west leg\'s column to the original\'s 18.07 m (old: the deck)', Math.abs(t('liftdock', 'legW') - 18.07) < 0.3 && t('liftdock', 'legW', O) < 8, [t('liftdock', 'legW'), t('liftdock', 'legW', O)]);
check('Lift Dock: the east leg too; the deck beside them as before', Math.abs(t('liftdock', 'legE') - 18.07) < 0.3 && t('liftdock', 'deck') === t('liftdock', 'deck', O), [t('liftdock', 'legE'), t('liftdock', 'deck'), t('liftdock', 'deck', O)]);
// 6./7. Knartas
check('Knartas: the harbour\'s jars in their group on the quay (2.59 + about 1.1)', [t('knartas', 'jarsOn'), t('knartas', 'jars2On')].every((v) => v > 3.3 && v < 4.0) && t('knartas', 'jarsOn', O) < 2.8, [t('knartas', 'jarsOn'), t('knartas', 'jars2On'), t('knartas', 'jarsOn', O)]);
check('Knartas: the shed over the slope set down on it (its roof 2 m+ lower)', t('knartas', 'hut') < t('knartas', 'hut', O) - 2, [t('knartas', 'hut'), t('knartas', 'hut', O)]);
check('Knartas: the moored barge raised toward the original\'s height', t('knartas', 'barge') > t('knartas', 'barge', O) + 0.9, [t('knartas', 'barge'), t('knartas', 'barge', O)]);
await browser.close();
done();
