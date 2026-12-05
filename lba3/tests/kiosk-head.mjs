// Guard for FEEDBACK-REGISTRY row 80 (the user, 1.12: "the ticket kiosk's awning meets his head"; fixed by making the
// kiosks taller, props.js kiosk()). In the game: the spaceport's TICKETS · INFO kiosk (spaceport.js PORT_KIOSK) — the one
// the player queues at — and the space before its hatch, under the awning (local z from the counter's front out to the
// awning's scalloped edge, across the hatch). Rays straight down from 6 m over the ground at each spot: the lowest thing
// drawn over the ground there (the awning, its scallops) must clear Twinsen's own height (his drawn body's top, idle)
// with 30 cm to spare (today 45 cm; the kiosk before the fix, 35 cm lower, had 10 cm and fails this).
//   SERVE=1 node tests/kiosk-head.mjs
// Evidence: automated runtime only (SwiftShader).
import { launch, open, menu, checker, done } from './lib/boot.mjs';
const { check } = checker({ info: 'always' });
const { browser, page } = await launch();
await open(page, '?nocine');
await menu(page, 'new');
await page.waitForFunction(() => game.state === 'play' || game.state === 'dialog', null, { timeout: 600000 });
const r = await page.evaluate(async () => {
  const G = game, THREE = await import('three'), SP = await import('./src/game/spaceport.js');
  const K = SP.PORT_KIOSK, d = 1.4, w = 2.1;
  const hero = G.hero, box = new THREE.Box3().setFromObject(hero.rig.root);
  const heroH = +(box.max.y - hero.pos.y).toFixed(3);
  const ray = new THREE.Raycaster(), down = new THREE.Vector3(0, -1, 0);
  const meshes = []; G.scene.traverse((o) => { if (o.isMesh && o.visible && o !== hero.rig.root && !hero.rig.root.getObjectById(o.id)) meshes.push(o); });
  const spots = [];
  for (let lz = d / 2 + 0.2; lz <= d / 2 + 0.75; lz += 0.11) for (let lx = -w / 2 + 0.3; lx <= w / 2 - 0.3; lx += 0.3) {
    const x = K.x + Math.cos(K.ry) * lx + Math.sin(K.ry) * lz, z = K.z - Math.sin(K.ry) * lx + Math.cos(K.ry) * lz;
    const g = G.physics.groundAt(x, z);
    ray.set(new THREE.Vector3(x, g + 6, z), down); ray.far = 6.2;
    const hits = ray.intersectObjects(meshes, false).filter((h) => h.point.y > g + 0.3);
    const low = hits.length ? Math.min(...hits.map((h) => h.point.y)) - g : null;
    spots.push({ lx: +lx.toFixed(2), lz: +lz.toFixed(2), clear: low == null ? null : +low.toFixed(3) });
  }
  const over = spots.filter((s) => s.clear != null);
  return { heroH, spots: spots.length, covered: over.length, lowest: over.length ? Math.min(...over.map((s) => s.clear)) : null, worst: over.sort((a, b) => a.clear - b.clear).slice(0, 3) };
});
check(`1. under the spaceport kiosk's awning (row 80) the lowest edge clears Twinsen (${r.heroH} m tall) by 30 cm or more, and the awning is found over the spots (not a check of nothing)`,
  r.covered >= 6 && r.lowest >= r.heroH + 0.3, r);
await browser.close();
process.exit(done());
