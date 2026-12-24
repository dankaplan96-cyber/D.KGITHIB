// MOLEARM-2412 and GARWELL-2412 (rows 532, 521): Garrick as he plays, held at two of his stops, by what is drawn of him
// (handbone2412.mjs has the drawn hands of every body at their bones; this is what comes of it in play):
//   at the lane's drinking fountain the can in his claw, the claw at the bowl, nothing of his body in the bowl;
//   at the square's well, the water back, both claws on the coping and the bucket's handle in the right one;
//   at both his head in nothing, not stood down.
// Env: OLD=1: ?molearm=old&garwell=old (it reports; the checks fail there); SHOTS=dir: pictures of him close up at four
// stops. SERVE=1 / GAME_URL as the other suites.
import { launch, open, menu, checker } from './lib/boot.mjs';
import { fileURLToPath } from 'node:url';
import fs from 'node:fs';
import path from 'node:path';
const { check, done } = checker({ info: 'always' });
const OLD = !!process.env.OLD, SHOTS = process.env.SHOTS, Q = (OLD ? '&molearm=old&garwell=old' : '') + (process.env.QS || '');
if (SHOTS) fs.mkdirSync(SHOTS, { recursive: true });
const { browser, page } = await launch({ width: 960, height: 540 });
page.setDefaultTimeout(600000);
await open(page, '?nocine' + Q); await menu(page, 'new');
const lib = (f) => fileURLToPath(new URL('./lib/' + f, import.meta.url));
await page.addScriptTag({ path: lib('contact.js') }); await page.addScriptTag({ path: lib('headclip.js') });
const file = (n) => path.join(SHOTS, n + (OLD ? '-old' : '') + '.jpg');
const save = (n, url) => { if (SHOTS && url) fs.writeFileSync(file(n), Buffer.from(url.split(',')[1], 'base64')); };

const hold = (id, key, flags, shots) => page.evaluate(async ({ id, key, flags, shots }) => {
  const G = game, V = G.hero.pos.constructor, M = await import('./src/game/props613.js'); await M.load613(134);
  P.settle(); Object.assign(G.flags, { prologueDone: true, intro: true, chapterKey: key, ...flags }); G.flags.chapter = G.story.chapters.findIndex((c) => c.key === key); G.story.applyFlags(); G.step(0.3); P.settle();
  if (G.room) { G.exitRoom({ x: -42, z: 20, a: 0 }, true, true); G.step(0.3); P.settle(); }
  G.renderer.render(); G.walkers.force = 0;
  const r = G.npcs.find((n) => n.def.id === 'garrick'), i = r.stops.findIndex((s) => s.id === id), s = r.stops[i], h = G.hero, dt = 1 / 30;
  r.rig.play('idle'); r.rig.update(dt, 0);
  r.ri = i; r.pos.set(s.x, G.physics.groundAt(s.x, s.z, r.groundHint(s.x, s.z)), s.z); r.angle = r.targetAngle = s.a; r.sync(); r.arrived(s, true);
  r.carrySet(id === 'gar_rest' ? 'can' : null);   // (in his round he brings it there from the bed, and comes to the others with his hands empty)
  // (the hero by and the camera on him: a person out of the drawn view is posed without the hands' layer)
  const ha = s.a + 2.2, hx = s.x + Math.sin(ha) * 4, hz = s.z + Math.cos(ha) * 4, keep = () => { h.pos.set(hx, G.physics.groundAt(hx, hz), hz); h.angle = Math.atan2(s.x - hx, s.z - hz); h.onGround = true; h.vy = 0; };
  keep(); if (G.camRig.lba) G.camRig.lba.init = false; G.step(dt); G.renderer.render();
  let clip = 0, T = null, at = '';
  for (let k = 0; k < 120; k++) { keep(); r.tmr = 999; G.step(dt); if (G.state !== 'play') P.settle(); if (k % 15 === 0) G.renderer.render(); else G.scene.updateMatrixWorld(); const w = `${r.pos.x.toFixed(2)},${r.pos.z.toFixed(2)}`; if (w !== at) { at = w; T = HC.tris(r, 1.8); } clip = Math.max(clip, HC.clip(r, T).d); }
  // the drawn skin as it is now: a hand's, and the trunk's
  const rig = r.rig, m = rig.mesh, S = m.skeleton, SI = m.geometry.attributes.skinIndex, SW = m.geometry.attributes.skinWeight, PP = m.geometry.attributes.position;
  G.scene.updateMatrixWorld(true); S.update();
  const skin = (bones) => { const B = new Set(bones.map((b) => S.bones.indexOf(b))), L = []; for (let q = 0; q < PP.count; q++) { let w = 0; for (let k = 0; k < 4; k++) if (B.has(SI.getComponent(q, k))) w += SW.getComponent(q, k); if (w >= 0.6) L.push(m.localToWorld(m.applyBoneTransform(q, new V().fromBufferAttribute(PP, q)))); } return L; };
  const hand = (side) => skin([rig.j['arm' + side].hand]), own = (o) => { for (let p = o; p; p = p.parent) if (p === rig.root) return true; return false; };
  const gap = (side) => CT.near(hand(side).filter((_, q) => q % 6 === 0), CT.roots(), { skip: own, max: 0.8 }).d ?? 0.8;
  const hm = r._h613?.mesh, held = hm?.visible ? r._h613.name : null, grip = held ? new V().setFromMatrixPosition(hm.matrixWorld) : null;
  const out = { id, anim: rig.anim, standFor: rig.standFor || null, L: +gap('L').toFixed(3), R: +gap('R').toFixed(3), held, grip: grip ? +Math.min(...hand('R').map((p) => p.distanceTo(grip))).toFixed(3) : null, clip: +clip.toFixed(3), at, lean: r._wh?.P?.lean ?? null };
  // (props.js drinkingFountain: the bowl's middle 8 cm before its column, 0.28 m at the rim, 0.86 to 1.03 m up)
  if (id === 'gar_tap') { const g = G.physics.groundAt(-43.4, 36.6); out.bowl = +Math.max(0, ...skin(S.bones.filter((b) => !/^(sh|el|hand)/.test(b.name))).map((p) => { const y = p.y - g - 0.86; return y < 0 || y > 0.17 ? 0 : (y < 0.1 ? 0.08 + 1.6 * y : 0.24 + 0.67 * (y - 0.1)) - Math.hypot(p.x + 43.48, p.z - 37.4); })).toFixed(3); }
  if (shots) {
    const y = rig.root.rotation.y, p = rig.root.position, c = new V(p.x + Math.sin(y) * 0.45, p.y + (id === 'gar_tend' ? 0.65 : 0.95), p.z + Math.cos(y) * 0.45), cam = G.camera.position.clone();
    const url = (a, d, up) => { h.rig.root.visible = false; G.camera.position.set(c.x + Math.sin(y + a) * d, p.y + up, c.z + Math.cos(y + a) * d); G.camera.lookAt(c); G.camera.updateMatrixWorld(); G.renderer.render(); G.renderer.render(); const u = document.querySelector('canvas').toDataURL('image/jpeg', 0.92); h.rig.root.visible = true; G.camera.position.copy(cam); return u; };
    out.pics = {}; for (const [k, a] of shots) out.pics[k] = url(a, 2.5, 1.55);
  }
  return out;
}, { id, key, flags, shots });
const WATER = { c1_water: true, c1_veskGone: true, c1_done: true };
const at = async (id, key, flags, cams) => { const r = await hold(id, key, flags, SHOTS ? cams.map((a, i) => [id + '-' + i, a]) : null); for (const [n, u] of Object.entries(r.pics || {})) save(n, u); delete r.pics; return r; };
const tap = await at('gar_tap', 'well', {}, [-1.2, 1.2, -0.6]);
check(`Garrick at the fountain: at work, not stood down, the can in his claw (${tap.grip} m)`, tap.anim !== 'idle' && !tap.standFor && tap.held === 'wateringCan' && tap.grip <= 0.05, tap);
check(`Garrick at the fountain: his claw at the bowl (${tap.R} m), nothing of his body in it (${tap.bowl} m), his head in nothing (${tap.clip} m)`, tap.R <= 0.05 && tap.bowl <= 0.02 && tap.clip <= 0.02, tap);
if (SHOTS) { await at('gar_tend', 'well', {}, [-1.2, 1.2, -0.6]); await at('gar_rest', 'well', {}, [-0.6, 0.6, 0]); }
const gar = await at('gar_draw', 'project', WATER, [-1.45, -0.75, -0.95]);
check(`Garrick at the well: at work, not stood down, the bucket in his hand (${gar.anim})`, gar.anim !== 'idle' && !gar.standFor && gar.held === 'bucket', gar);
check(`Garrick at the well: both drawn hands on the coping (left ${gar.L} m, right ${gar.R} m), the bucket's handle in the right one (${gar.grip} m)`, gar.L <= 0.05 && gar.R <= 0.05 && gar.grip != null && gar.grip <= 0.05, gar);
check(`Garrick at the well: his head in nothing (${gar.clip} m)`, gar.clip <= 0.02, gar);
done();
await browser.close();
