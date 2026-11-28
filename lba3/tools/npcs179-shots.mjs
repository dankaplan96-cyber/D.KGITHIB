// NPCS-179: the pictures for the user's sheet (tools/npcs179-sheet.py). Automated runtime only (SwiftShader, headless
// Chromium): the game is put into each chapter by its flags, the hero placed near each person, the person held at
// their stop; nobody played this.
//   SERVE=1 node tools/npcs179-shots.mjs <out dir> [chars|square] [name for the square shot]
// `square` draws the busiest square (the 'street' benchmark's place) from high over it after a minute of the residents'
// rounds; run it on this tree and on the base commit's for the before / after pair.
import { launch, open, menu } from '../tests/lib/boot.mjs';
import fs from 'node:fs';
const [dir, mode = 'chars', sqName = 'square-after'] = process.argv.slice(2);
const ONLY = process.env.ONLY ? process.env.ONLY.split(',') : null;   // (ONLY=felix,bowls: just those frames again)
fs.mkdirSync(dir, { recursive: true });
const { browser, page } = await launch({ width: 1280, height: 720 });
page.setDefaultTimeout(0);
await open(page, '?nocine'); await menu(page, 'new');
await page.exposeFunction('__shot', async (name) => { await page.screenshot({ path: `${dir}/${name}.png` }); });
const res = await page.evaluate(async ({ mode, sqName, ONLY }) => {
  const G = game, P = G.physics, out = {};
  G.hud.show(false);
  const setCh = (key, extra = {}) => { const f = G.flags; Object.assign(f, { prologueDone: true, intro: true, chapterKey: key, c1_water: true, c1_done: true }, extra); f.chapter = G.story.chapters.findIndex((c) => c.key === key); G.hero.hasBall = true; G.story.applyFlags(); G.step(0.2); };
  const go = (room, at) => { if (room !== 'citadel') { G.regions.ensure(room, 'test'); G.step(0.2); } const Rm = room === 'citadel' ? null : G.regions.built(room); if (room === 'citadel') G.exitRoom(at, true, true); else G.enterRoom(room, at || Rm.spawn || null, true, true); G.story.refreshCast(); for (let i = 0; i < 6; i++) G.step(0.5); G.hud.show(false); };
  const npc = (id) => G.npcs.find((x) => x.def.id === id);
  // hold a resident at one of its stops (its act there), so the frame shows what it does
  const hold = (id, stopId) => { const r = npc(id); if (!r?.stops) return; const i = r.stops.findIndex((s) => s.id === stopId); if (i < 0) return; r.away = null; r.ri = i; r.slotAt(r.stops[i]); r.arrived(r.stops[i], true); r.tmr = 999; for (let k = 0; k < 8; k++) G.step(0.25); r.tmr = 999; };
  // the hero d m from the person at `side` rad off their facing; the camera from behind him, looking at them both
  const shot = async (name, id, d = 3.2, side = 0.7, cam = {}) => {
    if (ONLY && !ONLY.includes(name)) return;
    const n = npc(id); if (!n || !n.present) { out[name] = 'absent'; return; }
    // the hero a few metres off, behind the camera (out of the frame); the camera between, aimed at the person's chest
    const a = n.angle + side, hd = d + 2.2, x = n.pos.x + Math.sin(a) * hd, z = n.pos.z + Math.cos(a) * hd, h = G.hero;
    h.pos.set(x, P.groundAt(x, z, n.pos.y + 1.5), z); h.angle = Math.atan2(n.pos.x - x, n.pos.z - z); h.onGround = true; h.vy = 0; h.sync?.();
    for (let i = 0; i < 4; i++) G.frame(1 / 30, false);
    const C = G.camera, fov = C.fov, ht = (n.rig?.height || 1.6) * (n.rig?.root.scale.x || 1), my = n.pos.y + ht * 0.55;
    const up = cam.up ?? 1.4;
    C.fov = 45; C.updateProjectionMatrix();
    const ax = n.pos.x + (cam.aim?.x || 0), az = n.pos.z + (cam.aim?.z || 0);
    C.position.set(ax + Math.sin(a) * d, my + up, az + Math.cos(a) * d); C.lookAt(ax, my - 0.3, az);
    G.renderer.render();
    out[name] = [id, +n.pos.x.toFixed(1), +n.pos.z.toFixed(1), n.st || n.forceAnim || ''];
    await window.__shot(name);
    C.fov = fov; C.updateProjectionMatrix();
  };
  if (mode === 'square') {
    setCh('project'); go('citadel', { x: -42, z: 6, a: 0 });
    // (the residents in full for a minute, then two more minutes counted: how many street residents are within 30 m of the
    //  square's middle, on average and at most — one frame alone is luck)
    if (G.walkers) G.walkers.force = 0; for (let i = 0; i < 120; i++) G.step(0.5);
    let sum = 0, max = 0, k = 0;
    for (let i = 0; i < 240; i++) { G.step(0.5); const c = (G.walkers?.res || []).filter((r) => r.present && !r.away && !r.inside && Math.hypot(r.pos.x + 42, r.pos.z - 6) < 30).length; sum += c; max = Math.max(max, c); k++; }
    out.near30 = { avg: +(sum / k).toFixed(2), max, samples: k };
    if (G.walkers) G.walkers.force = null;
    G.hero.pos.set(-44, P.groundAt(-44, 6), 6); G.hero.sync?.(); for (let i = 0; i < 4; i++) G.frame(1 / 30, false);
    const C = G.camera; C.position.set(-20, 30, 34); C.lookAt(-46, 2, 10); G.renderer.render();
    const v = new (C.position.constructor)(), seen = [];
    for (const n of G.npcs) { if (!n.present || !n.rig?.root.visible) continue; v.set(n.pos.x, n.pos.y + 1, n.pos.z).project(C); if (Math.abs(v.x) < 1 && Math.abs(v.y) < 1 && v.z < 1) seen.push(n.def.id); }
    out.inFrame = seen; out.residents = seen.filter((id) => G.npcs.find((n) => n.def.id === id)?.ambient);
    await window.__shot(sqName);
    return out;
  }
  // ---- chapter 2, the water back
  setCh('project');
  go('citadel', { x: -42, z: 8, a: 0 });
  hold('zed', 'zed_ring2'); await shot('zed', 'zed', 3.0, 0.9);
  hold('felix', 'felix_fish'); await shot('felix', 'felix', 3.0, -1.6);
  await shot('amos', 'amos', 3.0, 0.5);
  await shot('gleb', 'gleb', 3.0, 0.5);
  go('bazoo'); hold('missbloop', 'bloop_case'); await shot('missbloop', 'missbloop', 2.6, 1.5);
  go('tavern'); hold('oldtim', 'otim_t2'); await shot('oldtim', 'oldtim', 2.8, 0.8, { back: 3.6 });
  go('terminal'); hold('ferdi', 'ferdi_coffee'); await shot('ferdi', 'ferdi', 2.8, 0.8, { back: 3.6 });
  hold('zp_vrell', 'vrell_wall'); await shot('vrell_g', 'zp_vrell', 2.8, 0.7, { back: 3.6 });
  // ---- chapter 4 on
  setCh('dig');
  go('citadel', { x: 0, z: 38, a: 0 }); hold('zp_tosk', 'tosk_crates'); await shot('tosk', 'zp_tosk', 3.2, 0.8);
  go('terminal'); hold('zp_maun', 'maun_desk'); await shot('maun', 'zp_maun', 2.8, 0.8, { back: 3.6 });
  go('school'); await shot('leone', 'leone', 2.8, 0.5, { back: 3.6 });
  hold('tabata', 'tab_board'); await shot('tabata', 'tabata', 2.8, 2.2, { back: 3.6 });
  go('desert'); { const o = G.regions.built('desert').group.position; G.hero.pos.set(o.x - 20, P.groundAt(o.x - 20, 24), 24); } G.story.refreshCast(); for (let i = 0; i < 4; i++) G.step(0.5);
  await shot('bowls', 'carlo', 5.5, 1.75, { up: 2.4, aim: { x: -1.9, z: 0.3 } });
  await shot('gleb_kesh', 'gleb', 3.0, 0.4);
  go('otrhotel'); await shot('johnny', 'johnny', 2.6, 0.5, { back: 3.4 });
  go('isle_mosquibee'); hold('mb_astrid', 'as_great'); await shot('astrid', 'mb_astrid', 3.0, 0.5);
  setCh('pass'); go('hamalayi'); await shot('kropt_lhar', 'kroptman', 3.0, 0.5);
  setCh('observatory'); go('hamalayi'); await shot('kropt_camp', 'kroptman', 3.0, 0.5);
  setCh('council'); go('zeelich'); await shot('gleb_zee', 'gleb', 3.0, 0.4);
  return out;
}, { mode, sqName, ONLY });
console.log(JSON.stringify(res, null, 1));
fs.writeFileSync(`${dir}/${mode}.json`, JSON.stringify(res, null, 1));
await browser.close();
