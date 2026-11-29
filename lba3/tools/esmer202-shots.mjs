// ESMERBASE-202: the pictures for the user (the blockout behind ?esmer202=1). Automated runtime only (SwiftShader,
// headless Chromium, 960×540 at deviceScaleFactor 2, High). Chapter 4 by flags (as bu70-shots.mjs); free cameras placed
// by hand at each spot, the HUD hidden, one frame each. Nobody played this.
//   SERVE=1 node tools/esmer202-shots.mjs <out dir>
// Writes <dir>/<n>-<name>.png, <dir>/labels.json (where the overview's places fall in its picture, for the contact
// sheet) and <dir>/draws.json (three.js draw calls by pass at the game-camera spots, the switch on).
import { launch, open, menu } from '../tests/lib/boot.mjs';
import fs from 'node:fs';
const [dir] = process.argv.slice(2);
fs.mkdirSync(dir, { recursive: true });
const { browser, page } = await launch({ width: 960, height: 540, scale: 2 });
page.setDefaultTimeout(0);
await open(page, '?nocine');   // (ESMERBASE-202 is the default) await menu(page, 'new');
const shots = await page.evaluate(async () => {
  const G = game, out = { shots: [], labels: {}, draws: [] };
  G.settings.quality = 'high'; G.applySettings();
  Object.assign(G.flags, { prologueDone: true, intro: true, chapter: 1, chapterKey: 'project', c1_started: true, c1_done: true, c1_radio: true, c1_veskGone: true, c1_plan: true });
  G.hero.hasBall = true; G.story.nextChapter(); P.settle();
  Object.assign(G.flags, { c2_plan: true, c2_planBack: true, c2_okuOK: true, c2_cog: true, c2_cyl: true, c2_key: true, c2_broadcast: true, c2_shield: true, c2_veskDown: true });
  G.story.cur.toShell(); P.settle(); G.step(1.5); P.settle();
  const RD = G.renderer; RD.autoRes = false; RD.dyn = 1; RD.resize();
  const D = G.rooms.desert, o = D.group.position, h = G.hero, cam = G.camera, S = G.renderer.scene || G.scene;
  G.story.refreshCast(); for (let i = 0; i < 20; i++) G.step(0.5);
  const grab = (name) => { const u = RD.renderer.domElement.toDataURL('image/png'); out.shots.push([name, u]); };
  const count = (fn) => { const R = RD.renderer, n = { main: 0, shadow: 0 }, orig = R.renderBufferDirect.bind(R); R.renderBufferDirect = (c, sc, ...a) => { n[sc ? 'main' : 'shadow']++; return orig(c, sc, ...a); }; try { fn(); } finally { R.renderBufferDirect = orig; } return n; };
  const stand = (x, z, a) => { h.pos.set(o.x + x, G.physics.groundAt(o.x + x, o.z + z, 40), o.z + z); h.angle = a; h.onGround = true; h.vy = 0; G.camRig.lba.init = false; G.step(1.2); G.hud.show(false); for (let i = 0; i < 6; i++) G.frame(1 / 30, false); };
  // a free camera: placed, aimed, one frame drawn (the scene's fog off and the far plane out for the high view)
  const free = (name, at, look, { far = 0, hideHero = false } = {}) => {
    const f0 = cam.far, fog = S?.fog; if (far) { cam.far = far; if (S) S.fog = null; }
    cam.updateProjectionMatrix();
    const hv = h.rig?.root?.visible; if (hideHero && h.rig?.root) h.rig.root.visible = false;
    cam.position.set(o.x + at[0], at[1], o.z + at[2]); cam.lookAt(o.x + look[0], look[1], o.z + look[2]); cam.updateMatrixWorld();
    RD.render(); RD.render(); grab(name);
    if (far) { cam.far = f0; if (S) S.fog = fog; cam.updateProjectionMatrix(); }
    if (hideHero && h.rig?.root) h.rig.root.visible = hv;
  };
  G.hud.show(false);
  // 1. the island from high up, the mound marked (labels placed in the contact sheet from these projections)
  stand(-10, -51, Math.PI);
  {
    const at = [-20, 250, 150], look = [-8, 0, -28];
    const f0 = cam.far; cam.far = 3000; cam.updateProjectionMatrix();
    cam.position.set(o.x + at[0], at[1], o.z + at[2]); cam.lookAt(o.x + look[0], look[1], o.z + look[2]); cam.updateMatrixWorld();
    const V = new cam.position.constructor();
    const proj = (x, y, z) => { V.set(o.x + x, y, o.z + z).project(cam); return [+((V.x + 1) / 2).toFixed(4), +((1 - V.y) / 2).toFixed(4)]; };
    out.labels = { 'Bald Mountain: the mesa over the base': proj(-12.6, 10.5, -79.9), Hacienda: proj(53, 3, -119), 'Port Ludo / Kesh': proj(-52, 5, -6), 'Old harbour basin': proj(-62, 0, -55),
      'Rocky hill': proj(37, 8, -98), "Ilka's camp": proj(-10, 3, -46), 'Research post': proj(42, 2, -21), 'Temple of Bù (dig)': proj(64, 5, 28), 'Ferry pier': proj(-106, 2, 4) };
    cam.far = f0; cam.updateProjectionMatrix();
    free('overview', at, look, { far: 3000, hideHero: true });
  }
  // 2. the mesa from Ilka's camp: the sand path north, the climb round the flank
  stand(-9.5, -54, Math.PI);
  out.draws.push({ spot: 'camp, looking at the mesa', ...count(() => G.frame(1 / 30, true)) });
  free('approach', [2, 14, -38], [-14, 5, -76]);
  // 3. the whole mesa from the School's side: the climb, the landing, the top's edge
  free('climb', [-46, 22, -62], [-13, 6, -79], { hideHero: true });
  // 4. the landing and the base's round door (Twinsen on the landing)
  stand(-22.3, -77.4, -1.343 + Math.PI);
  out.draws.push({ spot: 'the landing, at the door', ...count(() => G.frame(1 / 30, true)) });
  free('door', [-31, 11.5, -74], [-20.7, 8.2, -78.1]);
  // 5. the top: the X lid sunk in the middle (its broken quarter over the shaft), the family, the beacon, the lean-to
  stand(-9.0, -77.5, 0.6);
  out.draws.push({ spot: 'on the top', ...count(() => G.frame(1 / 30, true)) });
  free('top', [4, 21, -66], [-12.6, 9.8, -80.2]);
  // the rooms: the room camera's own angle, pulled back (k) and centred on a spot
  const roomShot = (name, room, sx, sz, k, look) => {
    const c = G.rooms[room].center; G.enterRoom(room, { x: c.x + sx, z: c.z + sz, a: 0 }, true, true);   // (straight in: the shots after a walked door came out black)
    for (let i = 0; i < 40 && G.trans; i++) G.step(0.1);
    P.settle();   // (a remark or a scene left open stops the camera's follow: the room's pictures came out black)
    G.step(1.0); h.pos.set(c.x + sx, 0, c.z + sz); G.camRig.lba.init = false; G.step(1.2); G.hud.show(false); for (let i = 0; i < 6; i++) G.frame(1 / 30, false);
    // (the picture's own camera, as LBA2's room view: 45° round, 35° down, a narrow lens framing `k` × the room's size;
    //  the rig's camera is not used: it follows on its own schedule)
    const cam = G.camera, f0 = cam.fov, p0 = cam.position.clone(), q0 = cam.quaternion.clone();
    const R = G.rooms[room], view = Math.max(R.view || 18, 12) * k, dist = 110, el = 0.62;
    cam.position.set(c.x + look[0] + Math.cos(el) * Math.sin(Math.PI / 4) * dist, Math.sin(el) * dist, c.z + look[1] + Math.cos(el) * Math.cos(Math.PI / 4) * dist);
    cam.fov = (2 * Math.atan((view / 2) / dist) * 180) / Math.PI; cam.updateProjectionMatrix();
    cam.lookAt(c.x + look[0], 0.8, c.z + look[1]); cam.updateMatrixWorld(); RD.render(); RD.render(); grab(name);
    cam.fov = f0; cam.updateProjectionMatrix(); cam.position.copy(p0); cam.quaternion.copy(q0); cam.updateMatrixWorld();
    out.draws.push({ spot: name, ...count(() => G.frame(1 / 30, true)) });   // (counted after the picture: a counted frame before it left the rooms' pictures black)
  };
  // 6. the entrance hall (ORDER-88's room 29): the guard post and its rubble ramp, the lookout, the family's racks, the bulkhead
  roomShot('hall', 'esmerbase', 1.5, -3.0, 1.15, [-1.0, -1.0]);
  // 7. the dormitory (room 25): the bunks' dais, the made bunk, the lockers, the caved-in corner
  roomShot('dorm', 'esmerdorm', 1.5, 1.5, 1.2, [0, -0.5]);
  // 8. the lobby (room 30): the old lift (Twinsen in its car), its call button, the stair down
  roomShot('lift', 'esmerlobby', 3.0, -4.0, 1.0, [0.5, -1.5]);
  // 9. the hangar (room 32): the grounded shuttle on its dais, the gallery and its long stair, the lift, the crates
  roomShot('hangar', 'esmerhangar', 1.0, 7.5, 1.05, [0, -1.0]);
  // 10. the light down the launch shaft: the beam, the motes, the plants in its light
  roomShot('shaft', 'esmerhangar', 3.5, -5.0, 0.55, [3.5, -6.5]);
  out.lum = out.lum || [];
  return out;
});
let i = 1;
for (const [name, url] of shots.shots) { fs.writeFileSync(`${dir}/${i}-${name}.png`, Buffer.from(url.split(',')[1], 'base64')); console.log('shot', i, name); i++; }
fs.writeFileSync(`${dir}/labels.json`, JSON.stringify(shots.labels, null, 1));
fs.writeFileSync(`${dir}/draws.json`, JSON.stringify(shots.draws, null, 1));
shots.lum = shots.lum;
for (const d of shots.draws) console.log(JSON.stringify(d));
for (const d of shots.lum || []) console.log('LUM', JSON.stringify(d));
await browser.close();
