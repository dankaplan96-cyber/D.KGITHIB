// DP1-BREAK (docs/world-polish.md "Desert Island"; FEEDBACK-REGISTRY row 332): the breaker's pass over DESERT-POLISH-1,
// played by the game's own keys (tests/lib/player.js; a start spot is placed, the rest is walked, run or jumped):
//   A the ground    no NaN in Desert Island's terrain splat (a NaN drew the ground black: a bar along the cemetery's east
//                   wall); no black terrain pixel at the cemetery, the steps and the path in the play camera
//   B grounding     the walls, posts, graves and trees stand on the ground under them; every tread above the sand under
//                   it and the steps meeting the ground at both ends with a step no higher than a riser; the path's flags
//                   on the ground (no corner floating)
//   C perimeter     each cemetery wall and gate post held into from both sides, walking and jumping: never crossed, never
//                   stood on; the steps' sides held into from a tread; round the outside of the cemetery, behind the café
//                   and the bazaar, under the arch: reached or refused, never stuck
//   D doorways      the School door and the rooms' doors at a run, both ways
//   E second visit  with the pump freed and the pearl given: the rector gives no second pearl; the board and the lever
//                   read again, the controls back after each; old saves standing on a grave, a wall, a post, the
//                   fountain, the arch: on open ground with their flags
//   F camera        at the cemetery hollow, the steps, the arch and in the three rooms: Twinsen in view or outlined
// Automated runtime only (SwiftShader). `?dp1fix=old` brings the defects back (OLD=1 runs against it; the checks that
// fail there are listed in FEEDBACK-REGISTRY row 332).
import { launch, open, menu, done, checker } from './lib/boot.mjs';
import { fileURLToPath } from 'node:url';
import path from 'node:path';
import fs from 'node:fs';
const { check } = checker();
const OLD = !!process.env.OLD;
// (DESERT-POLISH-4, on by default: the slot between the café and the bazaar is closed, the trader's stall's side (a crate
//  at its mouth); C3 goes to its mouth on the square. DP4OLD=1 with ?desertpolish4=old: the slot itself, as before)
const DP4OLD = !!process.env.DP4OLD;
const SHOTS = process.env.SHOTS ? fileURLToPath(new URL('../captures/desert-polish1-break/' + process.env.SHOTS + '/', import.meta.url)) : '';
if (SHOTS) fs.mkdirSync(SHOTS, { recursive: true });
const { browser, page } = await launch({ width: 1280, height: 720 });
const ev = (f, a) => page.evaluate(f, a);
// (CRATER-1912: this pass is over DESERT-POLISH-1's cemetery, walls, steps and flagged path, which stand only with
//  ?crater1912=old now; tests/crater1912.mjs walks the original's crater)
await open(page, '?nocine&crater1912=old' + (OLD ? '&dp1fix=old' : '') + (DP4OLD ? '&desertpolish4=old' : '')); await menu(page, 'new');
await page.addScriptTag({ path: fileURLToPath(new URL('./lib/camwalk.js', import.meta.url)) });
await ev(() => { const G = game; P.settle();
  Object.assign(G.flags, { prologueDone: true, intro: true, chapter: 1, chapterKey: 'project', c1_started: true, c1_done: true, c1_radio: true, c1_veskGone: true, c1_plan: true });
  G.hero.hasBall = true; G.story.nextChapter(); P.settle();
  Object.assign(G.flags, { c2_plan: true, c2_planBack: true, c2_okuOK: true, c2_cog: true, c2_cyl: true, c2_key: true, c2_broadcast: true, c2_shield: true, c2_veskDown: true });
  G.story.cur.toShell(); P.settle(); G.step(1.5); P.settle(); G.camRig.setMode('follow');
  G.enterRoom('desert', { x: 3400 - 104, z: 4, a: Math.PI / 2 }, true); G.step(0.5); P.settle(); });
// in-page helpers: desert-local walks, the stuck watch, the hero's local spot
await ev(async () => {
  const G = game, THREE = await import('three'), M = await import('/src/game/desertpolish1.js');
  const S = (window.__brk = { stuck: [], win: [], M, THREE });
  const step0 = G.step.bind(G);
  G.step = (dt) => { step0(dt);
    const h = G.hero, up = G.input.keys.has('ArrowUp') && G.state === 'play' && !G.trans && !S.hold;
    if (!up) { S.win.length = 0; return; }
    S.win.push({ t: G.time, x: h.pos.x, z: h.pos.z });
    while (S.win.length > 1 && S.win[S.win.length - 1].t - S.win[0].t > 0.5) S.win.shift();
    const a = S.win[0], b = S.win[S.win.length - 1];
    // (DESERTFIX-2012: held against a person (SOLID-NPC: Lumi at her loom in the lane, D2) is not a trap in the ground: the
    //  planner's first plan does not see people and goes round them on its replan. Listed apart, as INFO)
    if (b.t - a.t >= 0.48 && Math.hypot(b.x - a.x, b.z - a.z) < 0.05) { const who = G.npcs.find((n) => n.present && n.pos && (n.bodyR ?? 0) > 0 && Math.hypot(n.pos.x - h.pos.x, n.pos.z - h.pos.z) < h.radius + n.bodyR + 0.1);
      (who ? (S.people ||= []) : S.stuck).push({ room: G.room?.id, x: +(b.x - (G.room?.id === 'desert' ? 3400 : 0)).toFixed(1), z: +b.z.toFixed(1), note: S.note, ...(who ? { against: who.def?.id } : {}) }); S.win.length = 0; }
  };
  const L = (x) => 3400 + x;
  window.B = {
    R: () => G.rooms.desert, H: (x, z) => G.rooms.desert.H(L(x), z),
    at: () => [+(G.hero.pos.x - 3400).toFixed(2), +G.hero.pos.y.toFixed(2), +G.hero.pos.z.toFixed(2)],
    go: (x, z, o = {}) => { S.note = o.note || ''; const r = P.go(L(x), z, { tol: 0.6, ...o }); P.settle(); return { r: r.r, at: B.at() }; },
    // hold Up toward (tx, tz) for s seconds (no route planning: the keys as a player would press them); jump: a run-up jump
    // on(x, z): where his standing height is watched (none: everywhere)
    push: (tx, tz, s = 2.0, jump = false, on = null) => { S.hold = true; const h = G.hero; P.face(L(tx), tz); let top = -1e9;
      if (jump) { if (h.behaviour !== 'athletic') P.tap('F2'); P.face(L(tx), tz); G.input.keys.add('ArrowUp'); G.step(0.12); P.tap('Space', 0); G.input.keys.add('ArrowUp'); }
      else G.input.keys.add('ArrowUp');
      for (let t = 0; t < s; t += 1 / 30) { G.step(1 / 30); if (h.onGround && (!on || on(h.pos.x - 3400, h.pos.z))) top = Math.max(top, h.pos.y); }
      P.release(); G.step(0.3); S.hold = false; if (h.behaviour !== 'normal') P.tap('F1'); return { at: B.at(), stoodTop: +top.toFixed(2) }; },
    onFloor: () => { const h = G.hero, R = G.room; return !!R && G.onRoomFloor(R, { x: h.pos.x, z: h.pos.z }) && Math.abs(h.pos.y - G.physics.groundAt(h.pos.x, h.pos.z, h.pos.y + 1)) < 0.6; },
  };
});

// ---------------------------------------------------------------- A the ground: no NaN splat, no black terrain
const A = await ev(() => { const R = B.R(), T = R.terrain, at = T.mesh.userData.full?.attributes || T.mesh.geometry.attributes;
  let nan = 0; for (const a of [at.splat, at.splat2, at.color]) for (const v of a.array) if (v !== v) nan++;
  return { nan, dropped: T.nanSplat }; });
check('A1 Desert Island\'s terrain: no NaN in its splat weights or colours (a NaN drew the ground black)', A.nan === 0, A);
const blackAt = async (name, x, z, a) => { const r = await ev(async ({ x, z, a }) => { const G = game, h = G.hero, { THREE } = window.__brk;
  CW.place({ room: 'desert', x: 3400 + x, z, a }); G.step(1.0); G.renderer.render();
  const gl = G.renderer.renderer.getContext(), W = gl.drawingBufferWidth, Hh = gl.drawingBufferHeight, px = new Uint8Array(W * Hh * 4); gl.readPixels(0, 0, W, Hh, gl.RGBA, gl.UNSIGNED_BYTE, px);
  const ray = new THREE.Raycaster(); ray.camera = G.camera; let black = 0, terr = 0;
  const shown = (o) => { for (let q = o; q; q = q.parent) if (!q.visible) return false; return true; };
  for (let y = 0; y < Hh; y += 8) for (let x = 0; x < W; x += 8) { const i = (y * W + x) * 4; if (px[i] + px[i + 1] + px[i + 2] > 12) continue; black++;
    ray.setFromCamera(new THREE.Vector2(x / W * 2 - 1, y / Hh * 2 - 1), G.camera); const f = ray.intersectObjects(G.scene.children, true).find((q) => q.object.isMesh && shown(q.object)); if (f?.object.name === 'terrain') terr++; }
  return { black, terr, at: B.at() }; }, { x, z, a });
  if (SHOTS) await page.screenshot({ path: path.join(SHOTS, name + '.png') });
  return r; };
const blk = { steps: await blackAt('01-steps-top', -17.2, -16.4, 1.5708), cemetery: await blackAt('02-cemetery', -2.6, -11.0, -2.6), path: await blackAt('03-path', -2.2, -12.6, 0.45), east: await blackAt('04-east-wall', 0.2, -17.0, -1.5708) };
check('A2 the steps, the cemetery and the path in the play camera: no terrain drawn black', Object.values(blk).every((q) => q.terr === 0), blk);

// ---------------------------------------------------------------- B grounding
// (the drawn things measured, not the rule they were built by: a ray up from under the ground at each foot finds the
//  first surface that is not the terrain; its height over the ground there is the gap under that foot)
const Bg = await ev(async () => { const G = game, { M, THREE } = window.__brk, D4 = (await import('/src/game/desert1812/crater.js')).D4, K = M.CEMETERY, S = M.STEPS, g = K.y, H = B.H, out = { bad: [], n: 0 };
  const ray = new THREE.Raycaster(), up = new THREE.Vector3(0, 1, 0), D = B.R().group; ray.camera = G.camera; D.updateMatrixWorld(true);
  const shown = (o) => { for (let q = o; q; q = q.parent) if (!q.visible) return false; return true; };
  const under = (x, z) => { const gy = H(x, z); ray.set(new THREE.Vector3(3400 + x, gy - 1.5, z), up); ray.far = 4;
    const f = ray.intersectObject(D, true).find((q) => q.object.isMesh && shown(q.object) && q.object.name !== 'terrain' && !/sea|water/i.test(q.object.name)); return f ? +(f.point.y - gy).toFixed(2) : null; };
  const down = new THREE.Vector3(0, -1, 0);
  const above = (x, z) => { const gy = H(x, z); ray.set(new THREE.Vector3(3400 + x, gy + 5, z), down); ray.far = 6; const f = ray.intersectObject(D, true).find((q) => q.object.isMesh && shown(q.object) && !/sea|water/i.test(q.object.name)); return f && f.object.name !== 'terrain' ? +(f.point.y - gy).toFixed(2) : 0; };
  // (and not buried: the wall's, the post's and the grave's top stands at least 0.35 m over the ground beside it)
  const stands = (what, x, z, min = 0.35) => { const t = above(x, z), side = Math.max(...[[0.35, 0], [-0.35, 0], [0, 0.35], [0, -0.35]].map(([a, b]) => H(x + a, z + b) - H(x, z))); if (t - side < min) out.bad.push({ what: what + ' buried', at: [+x.toFixed(2), +z.toFixed(2)], top: t, side: +side.toFixed(2) }); };
  const foot = (what, x, z, tol = 0.03) => { const gap = under(x, z); out.n++; if (gap == null || gap > tol) out.bad.push({ what, at: [+x.toFixed(2), +z.toFixed(2)], gap }); return gap; };
  for (const [n, x0, z0, x1, z1] of [['south', K.x0, K.z0, K.x1, K.z0], ['north', K.x0, K.z1, K.x1, K.z1], ['westA', K.x0, K.z0, K.x0, S.z - 1.3], ['westB', K.x0, S.z + 1.3, K.x0, K.z1], ['eastA', K.x1, K.z0, K.x1, -16.5], ['eastB', K.x1, -13.9, K.x1, K.z1]])
    for (let t = 0.05; t < 1; t += 0.1) { for (const o of [-0.12, 0.12]) foot('wall ' + n, x0 + (x1 - x0) * t + (z0 === z1 ? 0 : o), z0 + (z1 - z0) * t + (z0 === z1 ? o : 0)); stands('wall ' + n, x0 + (x1 - x0) * t, z0 + (z1 - z0) * t); }
  for (const [x, z] of [[K.x0, S.z - 1], [K.x0, S.z + 1], [K.x1, -16.2], [K.x1, -14.2]]) { for (const [a, b] of [[0.2, 0.2], [-0.2, 0.2], [0.2, -0.2], [-0.2, -0.2]]) foot('gate post', x + a, z + b); stands('gate post', x, z); }
  for (const [x, z] of [[-7.9, -19.0], [-6.3, -19.0], [-4.7, -19.0], [-7.9, -17.4], [-6.3, -17.4], [-4.7, -17.4], [-7.9, -13.6], [-4.7, -13.6]]) { for (const a of [-0.2, 0.2]) foot('grave', x + a, z); stands('grave', x, z); }
  // (DESERTFIX-2012: the two red trees by the west gate stand only under ?desert1812=old: D4 cut them, the crater's red
  //  trees are the kit's dead trees on the original's four spots, desertd4.js)
  for (const [tx, tz] of D4 ? [] : [[-10.6, S.z - 2.2], [-10.4, S.z + 2.3]]) for (const [a, b] of [[0, 0], [0.08, 0], [-0.08, 0], [0, 0.08], [0, -0.08]]) foot('tree', tx + a, tz + b);
  // (DESERTFIX-2012: STAIR-1812b's treads are one built stair with no underside, so the ray up from under the sand never
  //  meets them: each tread is found from above instead, its drawn top on its step's level (3 cm) and over the sand.
  //  B2 judges the sand against the treads; ?stair1812=old (the bricks) as before)
  const downAt = (x, z, from) => { ray.set(new THREE.Vector3(3400 + x, from, z), new THREE.Vector3(0, -1, 0)); ray.far = 3; const f = ray.intersectObject(D, true).find((q) => q.object.isMesh && shown(q.object) && q.object.name !== 'terrain' && !/sea|water|lamp/i.test(q.object.name)); return f ? f.point.y : null; };
  const S1812 = !/[?&]stair1812=old\b/.test(location.search);
  // the treads: drawn down into the sand (a foot under each); the sand never over a tread's top
  const dep = (S.x1 - S.x0) / S.n, riser = (S.top - g) / (S.n + 1); out.treads = [];
  for (let i = 0; i < S.n; i++) { const top = S.top + (g - S.top) * (i + 1) / (S.n + 1), x = S.x0 + (i + 0.5) * dep; let hi = -1e9; for (let k = -2; k <= 2; k++) hi = Math.max(hi, H(x + k * dep * 0.22, S.z)); out.treads.push(+(top - hi).toFixed(2)); if (hi > top + 0.01) out.bad.push({ tread: i, top: +top.toFixed(2), sand: +hi.toFixed(2) });
    if (!S1812) foot('tread', x, S.z);
    else { out.n++; const y = downAt(x, S.z, top + 1.0); if (y == null || Math.abs(y - top) > 0.03 || y < H(x, S.z)) out.bad.push({ what: 'tread', at: [+x.toFixed(2), S.z], drawn: y == null ? null : +y.toFixed(2), top: +top.toFixed(2) }); } }
  const t0 = S.top + (g - S.top) / (S.n + 1), tn = S.top + (g - S.top) * S.n / (S.n + 1);
  out.landing = +(H(S.x0 - 0.3, S.z) - t0).toFixed(2); out.foot = +(tn - H(S.x1 + 0.3, S.z)).toFixed(2); out.riser = +riser.toFixed(2);
  if (out.landing > riser + 0.06 || out.landing < 0) out.bad.push({ landing: out.landing });
  if (out.foot > riser + 0.06 || out.foot < 0) out.bad.push({ foot: out.foot });
  // the path's flags: each corner on the ground (a ray up under each corner meets the flag within 6 cm)
  const P0 = [[-3.0, -15.2], [-2.0, -11.0], [0.8, -8.0], [2.4, -5.0], [3.6, -2.6]]; out.flags = 0;
  for (let i = 0; i < P0.length - 1; i++) { const [ax, az] = P0[i], [bx, bz] = P0[i + 1], Lg = Math.hypot(bx - ax, bz - az), n = Math.floor(Lg / 0.9), ry = Math.atan2(bx - ax, bz - az);
    for (let k = 0; k < n; k++) { const t = (k + 0.5) / n, x = ax + (bx - ax) * t + ((k * 7) % 3 - 1) * 0.12, z = az + (bz - az) * t, r2 = ry + ((k * 5) % 3 - 1) * 0.15; out.flags++;
      for (const [u, v] of [[0.25, 0.18], [-0.25, 0.18], [0.25, -0.18], [-0.25, -0.18]]) { const gap = under(x + u * Math.cos(r2) + v * Math.sin(r2), z - u * Math.sin(r2) + v * Math.cos(r2)); if (gap != null && gap > 0.06) out.bad.push({ flag: [+x.toFixed(1), +z.toFixed(1)], gap }); } } }
  return out; });
check('B1 the cemetery\'s walls, gate posts, graves and trees stand on the ground (no gap under any foot) and are not buried', !Bg.bad.some((q) => q.what), Bg.bad.filter((q) => q.what).slice(0, 12));
check('B2 the steps: no sand over a tread; the top landing and the foot meet the ground within a riser', !Bg.bad.some((q) => 'tread' in q || 'landing' in q || 'foot' in q), { treads: Bg.treads, landing: Bg.landing, foot: Bg.foot, riser: Bg.riser, bad: Bg.bad.filter((q) => 'tread' in q || 'landing' in q || 'foot' in q) });
check('B3 the flagged path: no flag corner over 6 cm above the ground', !Bg.bad.some((q) => q.flag), { flags: Bg.flags, bad: Bg.bad.filter((q) => q.flag) });

// ---------------------------------------------------------------- C perimeter: walls and posts held into, walking and jumping
const C = await ev(() => { const G = game, { M } = window.__brk, K = M.CEMETERY, S = M.STEPS, out = [];
  // [name, a spot before it on one side, the point beyond it, the line's axis ('x': a wall along x, z fixed), its coordinate]
  const tests = [
    ['south wall from inside', [-6.3, -18.6], [-6.3, -21.5], 'z', K.z0], ['south wall from outside', [-6.0, -21.0], [-6.0, -18.6], 'z', K.z0],
    ['north wall from inside', [-6.3, -14.6], [-6.3, -11.5], 'z', K.z1], ['north wall from outside', [-6.0, -12.2], [-6.0, -14.6], 'z', K.z1],
    ['west wall from inside', [-8.4, -19.0], [-11.0, -19.0], 'x', K.x0], ['west wall from outside (south)', [-10.4, -19.0], [-8.0, -19.0], 'x', K.x0], ['west wall from outside (north)', [-10.3, -13.8], [-8.0, -13.8], 'x', K.x0],
    ['south wall from outside (west end)', [-8.8, -20.7], [-8.8, -18.6], 'z', K.z0], ['north wall from outside (east end)', [-3.6, -12.2], [-3.6, -14.6], 'z', K.z1],
    ['east wall from inside', [-4.0, -18.4], [-1.5, -18.4], 'x', K.x1],
    ['east wall from outside', [-1.9, -18.0], [-4.5, -18.0], 'x', K.x1], ['east gate post (south) from outside', [-1.9, -16.2], [-4.5, -16.2], 'x', K.x1],
    ['west gate post (north) from inside', [-8.2, -15.4], [-11.0, -15.4], 'x', K.x0],
  ];
  for (const [name, [sx, sz], [tx, tz], ax, c] of tests) for (const jump of [false, true]) {
    const go = B.go(sx, sz, { tol: 0.35, note: name });
    const side0 = Math.sign((ax === 'z' ? G.hero.pos.z : G.hero.pos.x - 3400) - c);
    const p = B.push(tx, tz, jump ? 1.1 : 2.0, jump, (x, z) => Math.abs((ax === 'z' ? z : x) - c) < 0.3), room = G.room?.id, side1 = Math.sign((ax === 'z' ? p.at[2] : p.at[0]) - c);
    out.push({ name, jump, go: go.r, room, crossed: side0 !== side1, stoodTop: p.stoodTop, at: p.at, ground0: +B.H(sx, sz).toFixed(2) });
    if (room !== 'desert') P.enter('desert');
  }
  return out; });
// (an athletic jump clears the 0.8 m wall, as any low wall in the game: allowed; walking through it, or standing on it, not)
const C1bad = (q) => q.go !== 'arrived' || q.room !== 'desert' || (q.crossed && !q.jump) || q.stoodTop >= 1.05;
check('C1 each cemetery wall and gate post held into from both sides, walking and jumping: reached, never walked through, never stood on', !C.some(C1bad), C.filter(C1bad));
const C2 = await ev(() => { const G = game, { M } = window.__brk, S = M.STEPS, out = {};
  // the steps: down at a run, up at a walk; from a middle tread held sideways and a jump sideways
  out.top = B.go(S.x0 - 1.2, S.z, { tol: 0.5, note: 'C2 to the top' }); out.downRun = B.go(S.x1 + 1.0, S.z, { tol: 0.5, run: true, note: 'C2 down at a run' }); out.up = B.go(S.x0 - 1.0, S.z, { tol: 0.5, note: 'C2 up' });
  const mid = S.x0 + (S.x1 - S.x0) * 0.45; out.mid = B.go(mid, S.z, { tol: 0.35, note: 'C2 to the middle tread' });
  out.side = []; for (const s of [-1, 1]) for (const jump of [false, true]) { B.go(mid, S.z, { tol: 0.35, note: `C2 to the middle tread (${s}, ${jump})` }); const p = B.push(mid, S.z + s * 4, 1.6, jump); out.side.push({ s, jump, off: +Math.abs(p.at[2] - S.z).toFixed(2), at: p.at, back: B.go(S.x1 + 1.0, S.z, { tol: 0.6, note: `C2 back from the side (${s}, ${jump})` }).r }); }
  // the cheek walls from the plateau beside the top flight (walked into, the steps below them), and off the top landing's
  // south corner round the cheek wall's end
  out.cheek = []; for (const s of [-1, 1]) { const cx = S.x0 + (s < 0 ? 1.5 : 0.8), g0 = B.go(cx, S.z + s * 1.95, { tol: 0.3, note: 'C2b to the cheek wall' }); const p = B.push(cx, S.z, 1.6); out.cheek.push({ s, go: g0.r, through: Math.abs(p.at[2] - S.z) < S.w / 2 + 0.38, at: p.at }); }
  // (from beside the north cheek wall, west along it onto the plateau, then onto the landing: as a player would walk.
  //  Straight to the landing the route pressed west up the sand slope north of the steps, too steep to climb, at
  //  (-13.1, -14.2): not a trap, a probe left that spot in six of eight directions and walked on to the landing)
  out.round = [B.go(S.x0 - 0.6, S.z + 1.95, { tol: 0.4, note: 'C2b west along the cheek wall' }).r, B.go(S.x0 - 0.7, S.z - 0.6, { tol: 0.3, note: 'C2b onto the landing' }).r]; out.corner = B.go(S.x0 + 0.4, S.z - 2.4, { tol: 0.5, maxT: 30, note: 'off the landing round the cheek wall' });
  return out; });
check('C2b the cheek walls beside the top flight: not walked through from the plateau; the landing left round their end', C2.cheek.every((q) => q.go === 'arrived' && !q.through) && C2.round.every((r) => r === 'arrived') && C2.corner.r === 'arrived', { cheek: C2.cheek, round: C2.round, corner: C2.corner });
check('C2 the School steps: down at a run and back up; held and jumped sideways from a middle tread: kept on them or able to walk back', C2.top.r === 'arrived' && C2.downRun.r === 'arrived' && C2.up.r === 'arrived' && C2.side.every((q) => q.back === 'arrived'), C2);
const C3 = await ev((DP4OLD) => { const out = [], { M } = window.__brk, K = M.CAFE, Z = M.BAZAAR, F = M.FOUNTAIN, A = M.ARCH;
  // round the outside of the cemetery, behind the café and the bazaar, under the arch: reached or refused, then back to open ground
  // (DESERTFIX-2012: the town's spots where DESERT-1812 D2 put the café, the bazaar, the fountain and the arch, from the
  //  game's own layout; they were the pre-D2 spots (x -83…-74), open sand now, and the walk there crossed the whole town.
  //  D2's bazaar stands alone: its west end's screen for the old gap between the café and the bazaar)
  const zm = (Z.z0 + Z.z1) / 2;
  for (const [name, x, z] of [['outside the cemetery, south-west', -10.4, -20.8], ['outside, south-east', -1.8, -20.6], ['outside, north-east', -1.9, -12.2], ['outside, north-west', -10.3, -12.6],
    ['behind the café (west)', K.x0 - 0.8, K.z0 + 2.0], ['behind the bazaar', (Z.x0 + Z.x1) / 2, Z.z0 - 0.5], Z.alone ? ['the bazaar\'s west screen', Z.x0 - 0.5, zm] : ['between the café and the bazaar', (K.x1 + Z.x0) / 2, DP4OLD ? Z.z0 + 0.6 : Z.z1 + 0.3], ['by the fountain\'s back', F.x, F.z - 1.7], ['the lane\'s end where the arch stood, north side', A.x, A.z0 + 0.8], ['the lane\'s end where the arch stood, south side', A.x, A.z1 - 0.8]]) {
    const r = B.go(x, z, { tol: 0.5, maxT: 90, note: name }); const back = B.go(name.includes('cemetery') || name.includes('outside') ? -6.3 : F.x + 0.6, name.includes('cemetery') || name.includes('outside') ? -16.2 : F.z + 4.3, { maxT: 200 });
    out.push({ name, r: r.r, at: r.at, back: back.r });
  }
  return out; }, DP4OLD);
check('C3 the perimeter: round the cemetery outside, behind the café and the bazaar, along the lane\'s end: every spot left again on foot', C3.every((q) => q.back === 'arrived'), C3);

const C4 = await ev(() => { const G = game, { M } = window.__brk, K = M.CAFE, cx = (K.x0 + K.x1) / 2 + 0.3, r = G.hero.radius;
  const g0 = B.go(cx, K.z1 + 1.2, { tol: 0.3, note: 'C4 before the counter' }); const p = B.push(cx, K.z1 - 2.0, 1.5); return { go: g0.r, at: p.at, r, into: +((K.z1 - 0.1) - (p.at[2] - r)).toFixed(2) }; });
check('C4 the café counter walked into from the square: he stops at its front, not in it', C4.go === 'arrived' && C4.into <= 0.06, C4);

// ---------------------------------------------------------------- D doorways at a run, both ways
const D = await ev(() => { const G = game, out = [];
  const door = G.story.doors().find((d) => d.room === 'schoolfoyer');
  for (let k = 0; k < 2; k++) {
    B.go(door.x - 3400 + 0.4 * (k ? 1 : -1), door.z - 3.0, { tol: 0.4, note: 'D before the School door' });
    const i = P.through(door.x, door.z, { run: true }); const inF = G.room?.id, onF = B.onFloor();
    const ex = G.room.exits.find((e) => e.to === 'school-out'); P.go(ex.x, ex.z - 2.5, { tol: 0.4 });
    const o = P.through(ex.x, ex.z, { run: true }); out.push({ k, in: inF, onF, out: G.room?.id, onO: B.onFloor(), r: [i.r, o.r] });
  }
  // (SCHOOL-1912: LBA2's chain, the practice room through the study hall; ?school1912=old: off the entrance hall)
  const pairs = G.rooms.schoolfoyer.exits.some((q) => q.room === 'schoolpractice') ? [['school', 'schoolfoyer'], ['schoolpractice', 'schoolfoyer']] : [['school', 'schoolfoyer'], ['schoolpractice', 'school']];
  for (const [to, back] of pairs) {
    P.enter(back); window.__brk.note = 'the foyer to ' + to + ' and back'; const e = G.room.exits.find((q) => q.room === to), c = G.room.center; P.go(e.x + Math.sign(c.x - e.x) * 2.4, e.z + Math.sign(c.z - e.z) * 2.4, { tol: 0.4 });
    P.through(e.x, e.z, { run: true }); const inn = G.room?.id, onF = B.onFloor();
    const e2 = G.room.exits.find((q) => q.room === back), c2 = G.room.center; P.go(e2.x + Math.sign(c2.x - e2.x) * 2.2, e2.z + Math.sign(c2.z - e2.z) * 2.2, { tol: 0.4 });
    P.through(e2.x, e2.z, { run: true }); out.push({ to, from: back, in: inn, onF, back: G.room?.id, onB: B.onFloor() });
  }
  return out; });
check('D the School door and the rooms\' doors at a run, in and out: the right room each time, on its floor', D.slice(0, 2).every((q) => q.in === 'schoolfoyer' && q.out === 'desert' && q.onF && q.onO) && D.slice(2).every((q) => q.in === q.to && q.back === q.from && q.onF && q.onB), D);

// ---------------------------------------------------------------- E second visit, rewards, old saves
const E = await ev(() => { const G = game, out = {}; let found = 0; const f0 = G.found.bind(G); G.found = (...a) => { if (/pearl/.test(a[0])) found++; return f0(...a); };
  window.__brk.note = 'the study hall: to the rector'; P.enter('school'); out.pearl0 = !!G.flags.a_pearl; P.talk('magus'); P.settle(); out.pearl1 = !!G.flags.a_pearl; out.f1 = found;
  P.talk('magus'); P.settle(); out.f2 = found;
  G.flags.c4_pump = true;
  P.enter('schoolfoyer'); const Bd = G.room.dp1Board; out.reads = [];
  for (let k = 0; k < 2; k++) { P.use(Bd.x, Bd.z, { near: 0.9, match: 2.0 }); const st = P.settle(); const x0 = G.hero.pos.x, z0 = G.hero.pos.z; P.holdFor(['ArrowUp'], 0.6); out.reads.push({ state: G.state, moved: +Math.hypot(G.hero.pos.x - x0, G.hero.pos.z - z0).toFixed(2), lines: st.lines }); }
  P.enter('schoolpractice'); const Pr = G.room.practice; out.lever = [];
  for (let k = 0; k < 3; k++) { P.use(Pr.lever.x, Pr.lever.z, { near: 0.9 }); P.settle(); out.lever.push({ broken: Pr.broken(), state: G.state }); }
  P.enter('desert'); G.step(0.5); out.wet = G.rooms.desert.group.getObjectByName('dp1 fountain water')?.visible;
  G.found = f0; return out; });
check('E1 the rector gives the pearl once: a second talk gives none; the board read twice and the lever pulled three times, the controls back after each', E.pearl1 && E.f2 === E.f1 && E.f1 <= 1 && E.reads.every((q) => q.state === 'play' && q.moved > 0.3) && E.lever.every((q) => q.broken === 0 && q.state === 'play') && E.wet === true, E);
const E2 = await ev(() => { const G = game, out = [], R = () => G.rooms.desert;
  for (const [name, x, z] of [['on a grave', -6.3, -17.4], ['in the south wall', -6.0, -19.9], ['in a west gate post', -9.4, -15.4], ['in an east gate post', -3.0, -14.2], ['in the fountain', -78.6, -1.3], ['where the arch\'s north pillar was before 18.12', -74.5, 0.0], ['in the bazaar\'s back wall', -77.0, -6.3]]) {
    const s = G.snapshot(); s.room = 'desert'; s.hero.x = 3400 + x; s.hero.z = z; s.flags.dp1b_marker = 5;
    G.applySave(s); G.step(0.5); P.settle(); const h = G.hero, lx = h.pos.x - 3400, lz = h.pos.z;
    const inside = R().dp1.solids.some((q) => Math.abs(lx - q.x) < q.hw && Math.abs(lz - q.z) < q.hd);
    const walk = B.go(lx + 1.5, lz + 0.5, { tol: 0.8, maxT: 60, note: 'E2 walk from an old save' }).r;
    out.push({ name, at: [+lx.toFixed(1), +lz.toFixed(1)], inside, onF: B.onFloor(), flag: G.flags.dp1b_marker, walk });
  }
  return out; });
check('E2 old saves standing where the new things stand (a grave, a wall, a gate post, the fountain, the old arch, the bazaar): on open ground, flags kept, walking', E2.every((q) => !q.inside && q.onF && q.flag === 5 && q.walk !== 'go:stuck'), E2);

// ---------------------------------------------------------------- F camera: Twinsen in view (or outlined) where walls stand close
await ev(async () => {
  const G = game, { THREE } = window.__brk, ray = new THREE.Raycaster(); ray.camera = G.camera;
  const inRig = (o, root) => { for (let a = o; a; a = a.parent) if (a === root) return true; return false; };
  const shown = (o) => { for (let a = o; a; a = a.parent) if (a.visible === false) return false; return true; };
  const opaque = (m) => m && m.visible !== false && m.colorWrite !== false && !(m.transparent && (m.opacity ?? 1) < 0.98) && !m.userData?.noCover;
  window.__cover = (hy, side = 0) => { const h = G.hero, cam = G.camera; cam.updateMatrixWorld(); G.scene.updateMatrixWorld(true);
    const sx = h.pos.x - cam.position.x, sz = h.pos.z - cam.position.z, sl = Math.hypot(sx, sz) || 1;
    const p = new THREE.Vector3(h.pos.x - (sz / sl) * side, h.pos.y + hy, h.pos.z + (sx / sl) * side), dir = p.clone().sub(cam.position), L = dir.length(); dir.normalize();
    ray.set(cam.position, dir); ray.near = Math.max(cam.near, 0.05); ray.far = L - 0.25;
    const people = [G.hero.rig.root, ...G.npcs.map((n) => n.rig?.root).filter(Boolean)];
    for (const r of ray.intersectObjects(G.scene.children, true)) { const o = r.object;
      if (!o.isMesh || o.isSkinnedMesh || o.isSprite || !shown(o) || people.some((q) => inRig(o, q))) continue;
      if (/grass|flower|sky|cloud|water|sea|shadow/i.test(o.name || '')) continue;
      if (![o.material].flat().some(opaque)) continue;
      return (o.name || o.parent?.name || o.type) + '@' + [r.point.x - (G.room?.id === 'desert' ? 3400 : 0), r.point.y, r.point.z].map((u) => u.toFixed(1)).join(','); }
    return null; };
});
const camSpots = [
  ['cemetery hollow, facing the steps', { room: 'desert', x: -6.3, z: -16.2, a: -1.5708 }], ['cemetery hollow, facing the School', { room: 'desert', x: -6.3, z: -16.2, a: 1.5708 }],
  ['cemetery, by the west gate', { room: 'desert', x: -8.6, z: -16.4, a: -1.5708 }], ['cemetery, south-east corner', { room: 'desert', x: -3.8, z: -19.2, a: 0.8 }],
  ['on the steps, half way down', { room: 'desert', x: -12.4, z: -16.4, a: 1.5708 }], ['on the steps, half way up', { room: 'desert', x: -12.4, z: -16.4, a: -1.5708 }],
  ['the east gate', { room: 'desert', x: -2.1, z: -15.2, a: 0.0 }], ['the arch, from the square', { room: 'desert', x: -75.6, z: 3.6, a: 1.5708 }], ['the arch, from Kesh', { room: 'desert', x: -73.4, z: 3.6, a: -1.5708 }],
  ['the square, before the café', { room: 'desert', x: -80.4, z: -1.6, a: 0 }], ['the square, at the café counter, under its awning', { room: 'desert', x: -80.4, z: -2.8, a: 0 }],
  ['before the bazaar', { room: 'desert', x: -77.0, z: -3.2, a: 0 }], ['before the bazaar, on a slant', { room: 'desert', x: -76.2, z: -3.3, a: 0.4 }],
  ['the old signpost, south of the cemetery', { room: 'desert', x: -7.2, z: -23.8, a: Math.PI }],
  ['north of the north wall, the dune bank behind', { room: 'desert', x: -5.0, z: -12.1, a: -1.5708 }],
];
const roomSpots = [['schoolfoyer', [[0, 2.5, Math.PI], [-3.5, -2.5, 0], [4.0, 2.4, Math.PI / 2], [-4.5, -0.6, -Math.PI / 2], [2.4, -2.6, 0]]], ['school', [[0, 0, 0], [0, 0, Math.PI], ['door', 0, 0]]], ['schoolpractice', [[3.0, 3.0, Math.PI], [-3.5, -2.5, 0.5], [4.0, -3.0, -1.0]]]];
const F = []; let fk = 0;
for (const [name, s] of camSpots) {
  const r = await ev((s) => { const G = game; CW.place({ ...s, x: 3400 + s.x }); CW.start(); CW.step(1.5); CW.stop(); G.renderer.render();
    const v = [window.__cover(1.5), window.__cover(1.0), window.__cover(1.25, -0.22), window.__cover(1.25, 0.22)];
    return { at: B.at(), covered: !!s.covered, inView: v.some((q) => !q), cover: v[0], camSees: G.camRig._sees(G.camera.position, G.hero.pos) }; }, s);
  if (SHOTS) await page.screenshot({ path: path.join(SHOTS, `cam-${String(++fk).padStart(2, '0')}.png`) });
  F.push({ name, ...r });
}
for (const [room, list] of roomSpots) for (const [dx, dz, a] of list) {
  const r = await ev(({ room, dx, dz, a }) => { const G = game; window.__brk.note = 'camera spot in ' + room;
    // (P.enter goes out by the room's own exit: from the study hall the practice room is reached through the entrance hall)
    if (G.room?.id !== room && G.room && !G.room.outdoor && !G.room.exits.some((e) => e.room === room)) P.enter('schoolfoyer');
    if (G.room?.id !== room) P.enter(room); const R = G.room, c = R.center;
    // ('door': a metre inside the study hall's door from the entrance hall)
    if (dx === 'door') { const e = R.exits.find((q) => q.room === 'schoolfoyer'); dx = (e.x - c.x) * 0.8; dz = (e.z - c.z) * 0.8; a = Math.atan2(c.x - e.x, c.z - e.z); }
    const x = c.x + dx, z = c.z + dz;
    // (walked there: the camera follows as it does in play)
    P.go(x, z, { tol: 0.4 }); P.face(x + Math.sin(a), z + Math.cos(a)); P.release(); G.step(1.5); G.renderer.render();
    const v = [window.__cover(1.5), window.__cover(1.0), window.__cover(1.25, -0.22), window.__cover(1.25, 0.22)];
    return { room: G.room?.id, want: room, at: [+(G.hero.pos.x - c.x).toFixed(1), +(G.hero.pos.z - c.z).toFixed(1)], inView: v.some((q) => !q), cover: v[0], camSees: G.camRig._sees(G.camera.position, G.hero.pos) }; }, { room, dx, dz, a });
  if (SHOTS) await page.screenshot({ path: path.join(SHOTS, `cam-${String(++fk).padStart(2, '0')}.png`) });
  F.push({ name: `${room} (${dx}, ${dz})`, ...r });
}
// (camcover.mjs's two rules: in view at head, chest or a shoulder; and the camera never reads him as seen while the scene
//  hides him — a spot it reads as hidden is drawn with his outline)
// (in the rooms, a spot the camera reads as hidden is drawn with his outline: the rooms' way (a lintel over a door, a lamp
//  over the hall); outdoors in view)
check('F1 the camera at the cemetery hollow, the steps, the east gate, the arch, the square, the bazaar, the old signpost and in the three School rooms: Twinsen in view (in a room: or outlined)', F.every((q) => (!q.want || q.room === q.want) && (q.inView || q.covered || (q.room && !q.camSees))), F.filter((q) => !((!q.want || q.room === q.want) && (q.inView || q.covered || (q.room && !q.camSees)))));
check('F2 nowhere does the camera read him as seen while the scene hides him', F.every((q) => !(q.camSees && !q.inView)), F.filter((q) => q.camSees && !q.inView));
console.log('INFO camera', JSON.stringify(F.map((q) => [q.name, q.inView, q.camSees, q.cover])));

const stuck = await ev(() => window.__brk.stuck);
console.log('INFO held against a person (not a trap):', JSON.stringify(await ev(() => window.__brk.people || [])));
check('no stuck point on any walk (Up held on a route, under 5 cm of progress in 0.5 s)', stuck.length === 0, stuck);
await browser.close();
done();
