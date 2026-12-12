// Guard for FEEDBACK-REGISTRY row 91 (Peto, 2.12: "the pliers in the inventory are in pieces" / "seem to miss some
// connecting element"). PROPS-300 (itemlook.js pliers): each half one piece crossing at the rivet, the two jaws meeting
// at the tip. Here: the inventory's own model of the pliers (itemlook.js stage.model('pliers')), its parts' boxes: every
// part touches the rest (one connected piece, 1 mm tolerance) and the two jaws (the tallest steel boxes) meet at the tip
// (their tips' inner edges ≤ 3 mm apart). `?props300=old` (the handles 4 cm off the jaws, the jaws parted) fails it, so it would catch a return.
//   SERVE=1 node tests/pliers-one.mjs
// Evidence: automated runtime only (SwiftShader).
import { launch, open, checker, done } from './lib/boot.mjs';
const { check } = checker({ info: 'always' });

async function probe(query) {
  const { browser, page } = await launch();
  await open(page, query);
  const r = await page.evaluate(async () => {
    const THREE = await import('three'), IL = await import('./src/game/itemlook.js');
    const m = IL.stage.model('pliers'); m.updateMatrixWorld(true);
    const parts = []; m.traverse((o) => { if (o.isMesh) parts.push(new THREE.Box3().setFromObject(o)); });
    // (the model is scaled to a unit sphere; its scale back to metres from the holder)
    let holder = null; m.traverse((o) => { if (!holder && o !== m && o.isGroup) holder = o; });
    const k = holder ? holder.scale.x : 1, tol = 0.001 * k;
    const touch = (a, b) => a.clone().expandByScalar(tol).intersectsBox(b);
    const seen = new Set([0]), q = [0];
    while (q.length) { const i = q.pop(); for (let j = 0; j < parts.length; j++) if (!seen.has(j) && touch(parts[i], parts[j])) { seen.add(j); q.push(j); } }
    // the jaws, in the model's own frame (metres, before the inventory's tilt and scale): each part's vertices taken
    // there; the jaws the two parts reaching highest; their tips the vertices in each jaw's top 5 mm; the gap between
    // the tips' inner edges across
    const meshes = []; m.traverse((o) => { if (o.isMesh) meshes.push(o); });
    const inner = meshes[0].parent, inv = inner.matrixWorld.clone().invert(), v = new THREE.Vector3();
    const local = meshes.map((o) => { const P = o.geometry.attributes.position, pts = []; for (let n = 0; n < P.count; n++) { v.fromBufferAttribute(P, n).applyMatrix4(o.matrixWorld).applyMatrix4(inv); pts.push([v.x, v.y]); } return pts; });
    const tops = local.map((pts, i) => [Math.max(...pts.map((p) => p[1])), i]).sort((x, y) => y[0] - x[0]);
    const tips = [tops[0][1], tops[1][1]].map((i) => { const t = Math.max(...local[i].map((p) => p[1])), xs = local[i].filter((p) => p[1] > t - 0.005).map((p) => p[0]); return { lo: Math.min(...xs), hi: Math.max(...xs) }; }).sort((x, y) => x.lo - y.lo);
    const gap = Math.max(0, tips[1].lo - tips[0].hi);
    return { parts: parts.length, connected: seen.size, jawGapMm: +(gap * 1000).toFixed(2), jawTops: [+tops[0][0].toFixed(3), +tops[1][0].toFixed(3)] };
  });
  await browser.close();
  return r;
}

const now = await probe('?nocine');
check('1. the inventory\'s pliers are one connected piece and the jaws meet at the tip (inner edges ≤ 3 mm apart)', now.parts >= 5 && now.connected === now.parts && now.jawGapMm <= 3, now);
const old = await probe('?nocine&props300=old');
check('2. ?props300=old (before the fix) fails it: the jaws parted at the tip (> 3 mm)', old.jawGapMm > 3, old);
process.exit(done());
