// HOLES-2512 (docs/lba-maturity/HOLES-2512.md): an opening he sees from close has walls going down into the dark, no flat dark
// sheet; the cover of the shaft in Citadel's square fits it, lies on the ground, is the Water Works', and he can use the
// shaft and walk round it, by keys.
//   SERVE=1 node tests/holes2512.mjs        (OLD=1: with ?holes2512=old, where every fault must be found as it was)
import fs from 'node:fs';
import { launch, open, menu, report } from './lib/boot.mjs';
const OLD = !!process.env.OLD, Q = '?nocine' + (OLD ? '&holes2512=old' : ''), { browser, page } = await launch({ width: 960, height: 640 }); page.setDefaultTimeout(900000);
const save = JSON.parse(fs.readFileSync(new URL('./fixtures/campaign/base-13.save.json', import.meta.url), 'utf8')).origins.flatMap((o) => o.localStorage).find((kv) => kv.name === 'lba3_save_v1').value;
const ev = (f, a) => page.evaluate(f, a);
await open(page, Q); await ev((v) => localStorage.setItem('lba3_save_v1', v), save); await open(page, Q); await menu(page, 'continue');
await ev(() => { for (let i = 0; i < 300 && game.state !== 'play'; i++) { game.input.taps.add('KeyE'); game.step(0.05); } P.settle(); });
let bad = 0;
// a fault check: with OLD=1 it must fail; an always check: it holds in both
const say = (p, n, d, t = '') => { if (!p) bad++; console.log(p ? 'PASS' : 'FAIL', n, t, JSON.stringify(d ?? '')); };
const check = (n, v, d) => say(OLD ? !v : v, n, d, OLD ? '(old: the fault is there)' : ''), always = (n, v, d) => say(v, n, d);

// ---------------------------------------------------------------- the pictures: what is seen in each opening
// [name, area, where, open it, half width, half depth, turn, the side it is seen from]
const W8 = "(await import('/src/game/wave8world.js')).W8.hatch", FW = "(await import('/src/game/francosworld.js'))";
const PLACES = [
  // (the split in the well cave's wall stands upright: seen in the pictures, not here)
  ['the shaft in Citadel\'s square', null, 'S.t163.side.ensureSlab()', 'S.t163.side.slab.set(true)', 0.45, 0.3, 0.35],
  ['the tent\'s trapdoor', 'wtent', 'G.room.trap.at', 'G.room.trap.setOpen(true)', 0.42, 0.42, 0],
  ['the Water Office\'s valve hatch', 'office', 'G.room.valveHatch', 'G.room.valveHatch.setOpen(true)', 0.42, 0.42, 0],
  ['the survey\'s hatch in the desert', 'desert', 'S.depth.gz', 'f.dx_gaze_dug=f.dx_gaze_open=true;S.depth.setGaze()', 0.4, 0.4, 0.4],
  ['the cellar\'s loose tile', 'cellar', 'S.kit2.tin', 'f.e2_tin=true;S.kit2.applyFlags();S.kit2.tin.tin.visible=false', 0.21, 0.21, 0.12],
  ['the cellar hatch on Zeelich', 'zeelich', '({x:2360.875,z:-13.9,y:6.03})', W8 + '.setOpen(1)', 0.25, 0.36, 0, Math.PI],
  ['a hole the Francos dug', 'isle_knartas', `(async()=>{const m=${FW};m.clearHoles();const s=m.FW.seat;return m.digHole(G,s.x+2.6,s.z+2.2)})()`, '', 0.24, 0.24, 0],
  ['the park\'s old well', 'desert', '(()=>{const D=G.regions.ensure("desert").dp3;D.setWellOpen(true);const w=D.wellDoor;return {x:w.x,z:w.z-1.2,y:G.physics.groundAt(w.x+1.9,w.z,40)+0.77}})()', 'G.regions.ensure("desert").dp3.setWellOpen(true)', 0.45, 0.45, 0],
  ['the fitter\'s hatch in Kesh', 'desert', '({x:3348.05,z:-26.27})', '{const o=[];G.scene.traverse(m=>{if(/^dp4 hatch/.test(m.name))o.push(m)});for(const m of o)m.visible=/open/.test(m.name)}', 0.36, 0.36, 0],
  ['the hoist\'s shaft in the temple', 'buhall', '({x:G.room.t163b.hoistW.x,z:G.room.t163b.hoistW.z-0.45,y:G.room.t163b.yT-0.18})', 'G.room.t163b.hoist.set(0,false)', 0.36, 0.24, 0],
  ['the drop in the tavern\'s cellar', 'tavcellar', "(()=>{const o=G.regions.centreOf('tavcellar');return {x:o.x-4.9,z:o.z+1,y:0}})()", '', 0.8, 0.8, 0],
];
for (const [name, room, at, on, hw, hd, ry, side = 0] of PLACES) {
  const r = await ev(async ({ room, at, on, hw, hd, ry, side }) => {
    const G = game, S = G.story, f = G.flags, AF = (async () => {}).constructor, run = (c) => new AF('G', 'S', 'f', c)(G, S, f), h = G.hero;
    if (room) { G.regions.ensure(room, 't'); if (G.room?.id !== room) G.enterRoom(room, null, true, true); } else if (G.room) G.exitRoom({ x: -36, z: 2.4, a: 0 }, true, true);
    for (let i = 0; i < 30; i++) { if (G.state === 'dialog') G.input.taps.add('KeyE'); G.step(1 / 30); }
    const p = await run('return await (' + at + ')'), C = G.camera, V = C.position.constructor;
    const y = p.y ?? G.physics.groundAt(p.x, p.z, h.pos.y + 1);
    h.pos.set(p.x + 5, G.physics.groundAt(p.x + 5, p.z + 5, y + 2), p.z + 5); if (room === 'tavcellar') h.pos.copy(new V(p.x - 3.4, 2.4, p.z - 1.5));
    if (on) await run(on); for (let i = 0; i < 6; i++) G.step(1 / 60); if (on) await run(on);
    const hid = [h.rig.root]; for (const n of G.npcs) if (n.rig?.root && Math.hypot(n.pos.x - p.x, n.pos.z - p.z) < 6) hid.push(n.rig.root); const was = hid.map((o) => o.visible); hid.forEach((o) => { o.visible = false; });
    const c = new V(p.x, y + 0.05, p.z), a = (ry ?? 0) + 0.2 + side, d = 4 * 0.41 / Math.tan(C.fov * Math.PI / 360);
    C.position.set(c.x + Math.sin(a) * d * 0.6, c.y + d * 0.8, c.z + Math.cos(a) * d * 0.6); C.lookAt(c); C.updateMatrixWorld(); G.renderer.render();
    const cv = document.createElement('canvas'), src = G.renderer.canvas; cv.width = 960; cv.height = 640; const x = cv.getContext('2d'); x.drawImage(src, 0, 0, 960, 640);
    const L = [], rr = ry ?? 0; for (let i = -4; i <= 4; i++) for (let j = -4; j <= 4; j++) { const lx = i / 4 * hw * 0.85, lz = j / 4 * hd * 0.85, q = new V(c.x + Math.cos(rr) * lx + Math.sin(rr) * lz, c.y, c.z - Math.sin(rr) * lx + Math.cos(rr) * lz).project(C);
      const px = x.getImageData(Math.round((q.x + 1) * 480), Math.round((1 - q.y) * 320), 1, 1).data; L.push(Math.round(0.21 * px[0] + 0.72 * px[1] + 0.07 * px[2])); }
    hid.forEach((o, i) => { o.visible = was[i]; }); L.sort((m, n) => m - n); let one = 0; for (const v of L) one = Math.max(one, L.filter((q) => q >= v && q <= v + 3).length);
    return { room: G.room?.id ?? 'citadel', dark: L[8], light: L[72], one: +(one / L.length).toFixed(2) };
  }, { room, at, on, hw, hd, ry, side });
  if (process.env.SHOW) await page.screenshot({ path: `${process.env.SHOW}/${name.replace(/[^a-z]+/gi, '-')}.jpg`, type: 'jpeg' });
  // one: the most of the opening that is one tone. A flat sheet is one tone; walls going down are many. (Measured: the sheets 0.75 to 1; walls 0.12 to 0.63, the shallow holes in plain earth the most)
  check(`${name}: its walls are seen going down into the dark`, r.one < 0.7 && r.dark < 60, r);
}

// ---------------------------------------------------------------- Citadel's square, played by keys
const go = () => ev((v) => { localStorage.setItem('lba3_save_v1', v); const G = game, s = JSON.parse(v); for (const k of ['t163_lxSeal', 't163_lxOpen']) delete s.flags[k]; s.room = null; s.hero.x = -34; s.hero.z = 4; delete s.hero.y; delete s.hero.floor; localStorage.setItem('lba3_save_v1', JSON.stringify(s)); G.startContinue();
  for (let i = 0; i < 900 && (G.trans || G.state !== 'play'); i++) { if (G.state === 'dialog') G.input.taps.add('KeyE'); G.step(1 / 30); } P.settle(); for (let i = 0; i < 60; i++) G.step(1 / 30); P.settle(); return G.room?.id ?? 'citadel'; }, save);
await go();
// the cover against the opening, in the slab's own frame
const fit = (b) => ev(async (b) => { const T = await import('three'), s = game.story.t163.side.slab; s.set(b); s.g.updateMatrixWorld(true); const inv = s.g.matrixWorld.clone().invert(); const box = (o) => { const B = new T.Box3(), v = new T.Vector3(); o.traverse((m) => { const P = m.geometry?.attributes.position; if (!P || (o === s.hole && m.name !== 'hole2512-cut' && s.hole.name)) return; for (let i = 0; i < P.count; i++) B.expandByPoint(v.fromBufferAttribute(P, i).applyMatrix4(m.matrixWorld).applyMatrix4(inv)); }); return B; };
  const lid = box(s.lid), hole = s.hole.isMesh ? new T.Box3().setFromCenterAndSize(new T.Vector3(), new T.Vector3(0.9, 0.02, 0.6)) : box(s.hole), c = lid.getCenter(new T.Vector3()), w = c.clone().applyMatrix4(s.g.matrixWorld);
  s.set(!!game.flags.t163_lxOpen); return { lid: [lid.max.x - lid.min.x, lid.max.z - lid.min.z].map((v) => +v.toFixed(2)), hole: [hole.max.x - hole.min.x, hole.max.z - hole.min.z].map((v) => +v.toFixed(2)), gap: +(lid.min.x - hole.max.x).toFixed(2), off: +Math.hypot(c.x, c.z).toFixed(3), foot: +(w.y - (lid.max.y - lid.min.y) / 2 - game.world.terrain.heightAt(w.x, w.z)).toFixed(3) }; }, b);
let r = await fit(false);
check('shut, the cover fits its opening: a finger\'s gap all round, no wider than it', r.lid.every((v, i) => v <= r.hole[i] && v >= r.hole[i] - 0.06) && r.off < 0.02, r);
r = await fit(true);
check('open, the cover lies beside the opening, clear of its edge', r.gap >= 0.1, r);
always('open, the cover lies on the paving: it neither floats nor sinks', Math.abs(r.foot) < 0.06, r);
const at = await ev(() => { const s = game.story.t163.side.slab; return { x: s.x, z: s.z }; });
const use = () => ev(({ x, z }) => { const u = P.use(x, z, { kind: 't163b', maxT: 20 }); return { r: u.r, label: u.target?.label ?? u.target?.id, text: JSON.stringify(u.lines || '').slice(0, 300) }; }, at);
await ev(() => { const s = game.story.t163.side, c = s.chain; window.__said = []; s.chain = function (l, ...a) { window.__said.push(...l.map((q) => q[1])); return c.call(this, l, ...a); }; });
r = await use(); await ev(() => { for (let i = 0; i < 90; i++) game.step(1 / 30); P.settle(); }); const words = await ev(async () => { const { t } = await import('/src/game/i18n.js'); return window.__said.map((k) => t(k)); }), keyed = await ev(() => !!game.flags.t163_lxSeal);
always('the cover is looked at by its prompt (t163_lxSeal)', keyed, r);
check('Twinsen calls it the Water Works\', no word of the Temple of Bù', words.some((w) => /Water Works cover/.test(w)) && !words.some((w) => /Bù/.test(w)), words);
r = await use();
always('its prompt pushes it aside (t163_lxOpen)', await ev(() => !!game.flags.t163_lxOpen && game.story.t163.side.slab.open), r);
// round it by keys: four points about it, then straight at it from four sides
r = await ev(({ x, z }) => { const G = game, h = G.hero, ph = G.physics, out = { free: 0, stuck: [] }; for (let i = 0; i < 16; i++) { const a = i / 16 * Math.PI * 2, px = x + Math.sin(a) * 1.35, pz = z + Math.cos(a) * 1.35;
    if (ph.near(px, pz).some((c) => c.enabled !== false && (c.noStand || c.block) && ph._inside(c, px, pz, 0.43))) continue; out.free++;
    h.pos.set(px, ph.groundAt(px, pz, h.pos.y + 1), pz); G.step(1 / 30); const g = P.go(x - 3.5, z + 2.5, { tol: 0.7, maxT: 25, fight: false }); if (Math.hypot(h.pos.x - x + 3.5, h.pos.z - z - 2.5) > 1.2) out.stuck.push([i, g.r, +(h.pos.x - x).toFixed(1), +(h.pos.z - z).toFixed(1)]); } return out; }, at);
always('from every free spot about it he walks away and is not caught', r.free >= 5 && !r.stuck.length, r);
r = await ev(({ x, z }) => { const G = game, h = G.hero, out = []; for (const a of [Math.PI / 2, 0, -Math.PI / 4]) { h.pos.set(x - Math.sin(a) * 1.7, G.physics.groundAt(x - Math.sin(a) * 1.7, z - Math.cos(a) * 1.7, h.pos.y + 1), z - Math.cos(a) * 1.7); h.angle = a; G.step(1 / 30); h.angle = a; G.input.keys.add('ArrowUp'); let m = 9; for (let i = 0; i < 60; i++) { G.step(1 / 30); m = Math.min(m, Math.hypot(h.pos.x - x, h.pos.z - z)); } G.input.keys.delete('ArrowUp'); G.step(0.1); out.push(+m.toFixed(2)); } return out; }, at);
check('he does not walk on the air over the open shaft', r.every((d) => d > 0.4), r);
r = await use(); const down = await ev(() => { for (let i = 0; i < 300 && (game.trans || game.room?.id !== 'sewer'); i++) game.step(1 / 30); return game.room?.id; });
always('its prompt takes him down to the sewers', down === 'sewer', { ...r, down });
// ---------------------------------------------------------------- the tent's trapdoor: onto it, and down
r = await ev(() => { const G = game; P.settle(); G.enterRoom('wtent', null, true, true); for (let i = 0; i < 30; i++) G.step(1 / 30); P.settle(); G.flags.sw_trap = true; G.room.trap.setOpen(true); const t = G.room.trap.at; P.go(t.x, t.z, { tol: 0.1, maxT: 60, fight: false }); for (let i = 0; i < 200 && (G.trans || G.room?.id === 'wtent'); i++) G.step(1 / 30); return G.room?.id; });
always('the tent\'s open trapdoor takes him down', r === 'sewer', r);
r = await ev(() => { const G = game; G.regions.ensure('bu_cata', 't'); G.enterRoom('bu_cata', null, true, true); for (let i = 0; i < 20; i++) G.step(1 / 30); const s = G.room.t163.sandBox, y0 = G.physics.groundAt((s.x0 + s.x1) / 2, (s.z0 + s.z1) / 2, 3), V = G.hero.pos.constructor; let n = 0, top = -1;
  G.scene.traverse((m) => { if (!m.isInstancedMesh || m.name !== 'hole2512-inside') return; n += m.count; m.computeBoundingBox(); top = Math.max(top, m.boundingBox.clone().applyMatrix4(m.matrixWorld).max.y - y0); }); return { n, top: +top.toFixed(2) }; });
check('the catacombs\' twelve burial niches go into the wall, under the height the view cuts it at (0.45)', r.n === 12 && r.top <= 0.45, r);
const errs = report.fails.map((f) => f.kind + ': ' + f.text); always('no page error', !errs.length, errs.slice(0, 3));
await browser.close(); console.log('VERDICT:', bad ? 'FAIL' : 'PASS'); process.exit(bad ? 1 : 0);
