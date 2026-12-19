// PIPE-CAM (the user, 30.11, a photo from Citadel: "didn't we fix this already??"): Twinsen under the project's long
// raised water main (island.js drawPipe / pipeVolumes: the main across Citadel on A-frame trestles, the branch to the
// Whispering Cliffs, the stubs) showed from the play camera only as his see-through outline. This walks him by the
// KEYBOARD (Playwright's page.keyboard through the game's own key listener, frames stepped at 60 fps, game.testFreeze)
// along every stretch of the elevated pipe where he can stand under it, at the defaults (Follow, Far, Classic controls),
// and per camera frame measures how much of him the pipe's tube covers from the lens: six points up his body (0.2 …
// 1.65 m over his feet), each line from the lens cut by a tube (the distance from the line to the pipe's axis under its
// radius). A frame is HIDDEN when the lines to his head (1.55 m) and his chest (1.05 m) are both cut.
// The walks come from the pipe's own camera volumes (the boxes pipeVolumes registers: unnamed camOnly ones before
// PIPE-CAM, marked `pipe` since), every SPACING m where the tube runs 1.9-5 m over standable ground: under it along it both ways, across
// under it both ways, and beside it (1.6 m off, outside the trestles' legs) both ways.
// Judged (CHECK=1): no walk hidden longer than HID_MAX s at a stretch; the whole run's hidden time under HID_SUM s.
// Listed: the camera's own motion (tests/lib/camwalk.js stats: the least arm, the heading's largest step a 60th, the
// view off his back walking steady), to compare before and after.
// Env: CAM=follow|lba (the view), DIST=near|medium|far, CONTROLS=classic|modern, ONLY=<regexp on the walk's name>, SPACING=<m> (6), OUT=<json>,
// SHOTS=<dir> (a picture at each listed walk's most-covered frame; SHOTLIST=<walk names joined by |>, else the
// SHOTN worst; SHOTFROM=<an earlier OUT json>: at its frames), QUERY as the other suites. GAME_URL / SERVE=1 as the other tests.
import { launch, open, menu, checker } from './lib/boot.mjs';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
const { check, checkVisual, done } = checker({ info: 'always' });
const ONLY = process.env.ONLY || '', OUT = process.env.OUT || '', SHOTS = process.env.SHOTS || '';
const CAM = process.env.CAM || 'follow', DIST = process.env.DIST || 'far', SPACING = +(process.env.SPACING || 6), CONTROLS = process.env.CONTROLS || 'classic';
const HID_MAX = +(process.env.HID_MAX || 0.35), HID_SUM = +(process.env.HID_SUM || 2);
const { browser, page } = await launch({ width: 960, height: 540 });
const ev = (f, a) => page.evaluate(f, a);
await open(page, '?nocine');
await menu(page, 'new');
await page.addScriptTag({ path: fileURLToPath(new URL('./lib/camwalk.js', import.meta.url)) });
const setup = await ev(([cam, dist, controls]) => {
  const r = CW.setup(); const G = game;
  G.settings.camera = cam; G.settings.camDist = dist; G.settings.controls = controls; G.applySettings(); G.camRig.cut = false;
  return { ...r, cam: G.settings.camera, dist: G.settings.camDist, controls: G.settings.controls };
}, [CAM, DIST, CONTROLS]);
console.log('settings', JSON.stringify(setup));

// the pipe's runs and the walks along them
const walks = await ev((SPACING) => {
  const G = game, W = G.world, P = G.physics, occ = W.occ;
  CW.place({ x: -73.5, z: -24, a: 0 });   // (Citadel drawn, in play)
  // the pipe's axis segments: [ax, ay, az, bx, by, bz, r]
  // the pipe's axis segments [ax, ay, az, bx, by, bz, r], from the boxes pipeVolumes registers (unnamed camOnly ones before
  // PIPE-CAM, marked v.pipe since): hw = L / 2 + R, hd = R = 1.42 r, y0..y1 the run's heights ± R (the middle height kept:
  // a metre's run rises a few cm at most)
  const segs = [];
  for (const v of occ.list) {
    if (!(v.pipe || (v.camOnly && !v.name)) || v.kind !== 'box') continue;
    const r = v.hd / 1.42, ux = Math.cos(v.rot), uz = -Math.sin(v.rot), h = Math.max(0, v.hw - v.hd), yc = (v.y0 + v.y1) / 2;
    segs.push([v.x - ux * h, yc, v.z - uz * h, v.x + ux * h, yc, v.z + uz * h, r]);
  }
  // (and the station's main over the gate lane, a scenery volume since P58-HW: its box along local z, the tube r 0.26)
  for (const v of occ.list) {
    if (v.name !== 'station main, the bridge') continue;
    const ux = Math.sin(v.rot), uz = Math.cos(v.rot), h = v.hd - 0.3, yc = (v.y0 + v.y1) / 2;
    segs.push([v.x - ux * h, yc, v.z - uz * h, v.x + ux * h, yc, v.z + uz * h, 0.26]);
  }
  window.__pipeSegs = segs;
  const out = [];
  let acc = 1e9, last = null;
  for (let si = 0; si < segs.length; si++) {
    const [ax, ay, az, bx, by, bz, r] = segs[si], L = Math.hypot(bx - ax, bz - az);
    if (L < 0.3) { continue; }   // (a riser)
    if (last) acc += Math.hypot(ax - last[0], az - last[1]);
    last = [ax, az];
    if (acc < SPACING) continue;
    const x = (ax + bx) / 2, z = (az + bz) / 2, y = (ay + by) / 2, g = P.groundAt(x, z, y - 0.5), cl = y - g;
    if (!(cl > 1.9 && cl < 5) || P.blockedAt(x, z, g + 0.3, 0.35) || Math.abs(W.terrain.heightAt(x, z) - g) > 0.6 && g < W.terrain.heightAt(x, z)) continue;
    acc = 0;
    const ux = (bx - ax) / L, uz = (bz - az) / L, nx = -uz, nz = ux, head = (dx, dz) => Math.atan2(dx, dz);
    const id = `${x.toFixed(1)},${z.toFixed(1)}`;
    const mk = (name, sx, sz, dx, dz, s) => {
      const gg = P.groundAt(sx, sz, g + 1.5);
      if (Math.abs(gg - g) > 1.5 || P.blockedAt(sx, sz, gg + 0.3, 0.35)) return;
      out.push({ name: `${name} @${id}`, x: +sx.toFixed(2), z: +sz.toFixed(2), y: +gg.toFixed(2), a: head(dx, dz), keys: s ? [[['ArrowUp'], s], [[], 0.6]] : [[[], 3]], at: [x, z], clear: +cl.toFixed(2) });
    };
    // (along: from 3 m before the spot, 4 s of Up at a walk; across: from 3.5 m off it, 3 s; beside: 1.6 m off, 4 s)
    mk('along under +', x - ux * 3, z - uz * 3, ux, uz, 4);
    mk('along under -', x + ux * 3, z + uz * 3, -ux, -uz, 4);
    mk('across under +', x - nx * 3.5, z - nz * 3.5, nx, nz, 3);
    mk('across under -', x + nx * 3.5, z + nz * 3.5, -nx, -nz, 3);
    mk('beside +', x + nx * 1.6 - ux * 3, z + nz * 1.6 - uz * 3, ux, uz, 4);
    mk('beside -', x - nx * 1.6 + ux * 3, z - nz * 1.6 + uz * 3, -ux, -uz, 4);
    // (standing under it, facing along it, 3 s)
    mk('stand under', x, z, ux, uz, 0);
  }
  // the per-frame measure, after camwalk.js's own record of the frame
  const C = G.camRig, cam = G.camera;
  const HS = [0.2, 0.5, 0.8, 1.05, 1.3, 1.55];
  // the least distance between segments p0-p1 and q0-q1 (both 3-D)
  const segDist = (p0x, p0y, p0z, p1x, p1y, p1z, q0x, q0y, q0z, q1x, q1y, q1z) => {
    const ux = p1x - p0x, uy = p1y - p0y, uz = p1z - p0z, vx = q1x - q0x, vy = q1y - q0y, vz = q1z - q0z, wx = p0x - q0x, wy = p0y - q0y, wz = p0z - q0z;
    const a = ux * ux + uy * uy + uz * uz, b = ux * vx + uy * vy + uz * vz, c = vx * vx + vy * vy + vz * vz, d = ux * wx + uy * wy + uz * wz, e = vx * wx + vy * wy + vz * wz;
    const D = a * c - b * b;
    let sN, sD = D, tN, tD = D;
    if (D < 1e-9) { sN = 0; sD = 1; tN = e; tD = c; } else { sN = b * e - c * d; tN = a * e - b * d; if (sN < 0) { sN = 0; tN = e; tD = c; } else if (sN > sD) { sN = sD; tN = e + b; tD = c; } }
    if (tN < 0) { tN = 0; if (-d < 0) sN = 0; else if (-d > a) sN = sD; else { sN = -d; sD = a; } } else if (tN > tD) { tN = tD; if (-d + b < 0) sN = 0; else if (-d + b > a) sN = sD; else { sN = -d + b; sD = a; } }
    const sc = Math.abs(sN) < 1e-9 ? 0 : sN / sD, tc = Math.abs(tN) < 1e-9 ? 0 : tN / tD;
    const dx = wx + sc * ux - tc * vx, dy = wy + sc * uy - tc * vy, dz = wz + sc * uz - tc * vz;
    return Math.hypot(dx, dy, dz);
  };
  window.__pipeCover = () => {
    const c = cam.position, h = G.hero.pos, cut = [];
    const near = segs.filter((s) => Math.min(Math.hypot(s[0] - h.x, s[2] - h.z), Math.hypot(s[3] - h.x, s[5] - h.z)) < 16);
    for (const hy of HS) {
      let hit = false;
      for (const s of near) { if (segDist(c.x, c.y, c.z, h.x, h.y + hy, h.z, s[0], s[1], s[2], s[3], s[4], s[5]) < s[6]) { hit = true; break; } }
      cut.push(hit);
    }
    return cut;
  };
  const up = C.update.bind(C);
  window.__PC = [];
  C.update = (...args) => {
    up(...args);
    if (!CW.on || C.cine || C.override || C.iso || (G.room && !G.room.outdoor)) return;
    const cut = window.__pipeCover();
    window.__PC.push({ cut: cut.filter(Boolean).length, hid: cut[5] && cut[3], head: cut[5], pitch: C.pitch, door: !!C.ch?.door, ha: G.hero.angle });
  };
  return out;
}, SPACING);
console.log(`${walks.length} walks from the pipe's volumes`);

const list = walks.filter((w) => !ONLY || new RegExp(ONLY).test(w.name));
const results = [];
const runWalk = async (w, stopAt = -1) => {
  // (CW.place teleports him and snaps the view: the camera's scene-change hold, CAM-DOORS, keeps the view at his back
  // until he is 1 s and 3 m from there. Staged: that hold is let go after the placing, as if he had walked there)
  await ev((w) => { CW.place(w); const ch = game.camRig.ch; if (ch) { ch.door = null; ch.doorOutT = 0; } window.__PC = []; CW.start(); }, w);
  let stopped = false;
  for (const [keys, s] of w.keys) {
    for (const k of keys) await page.keyboard.down(k);
    if (!stopped) stopped = await ev(([s, stopAt]) => CW.step(s, 60, stopAt), [s, stopAt]);
    for (const k of keys) await page.keyboard.up(k);
    if (stopped) break;
  }
};
for (const w of list) {
  await runWalk(w);
  const st = await ev(() => {
    const s = CW.stop(), F = window.__PC, dt = 1 / 60;
    let hid = 0, run = 0, runMax = 0, cov = 0, head = 0, worst = -1, wc = -1, door = 0;
    for (let i = 0; i < F.length; i++) {
      const f = F[i]; if (f.door) door++; cov += f.cut / 6; if (f.head) head += dt;
      if (f.hid) { hid += dt; run += dt; runMax = Math.max(runMax, run); } else run = 0;
      const sc = f.cut + (f.hid ? 6 : 0); if (sc > wc) { wc = sc; worst = i; }
    }
    return { frames: F.length, hidden: +hid.toFixed(2), hidRun: +runMax.toFixed(2), headCut: +head.toFixed(2), cover: +(cov / Math.max(1, F.length)).toFixed(3), worst, worstCut: wc,
      minArm: s.minArm, maxStep: s.maxStepDeg60, maxOffSteady: s.maxOffSteady, maxArmRate: s.maxArmRate, under5run: s.under5run, inside: s.inside, door, maxPitch: +Math.max(...F.map((f) => f.pitch)).toFixed(2),
      // (his own heading's largest turn from where he set off, degrees: with camera-relative controls a swing of the view bends his way)
      heroTurn: F.length ? +Math.max(...F.map((f) => Math.abs(Math.atan2(Math.sin(f.ha - F[0].ha), Math.cos(f.ha - F[0].ha))) * 57.2958)).toFixed(1) : 0 };
  });
  results.push({ name: w.name, start: [w.x, w.z, w.y], a: +w.a.toFixed(3), clear: w.clear, ...st });
  console.log(`- ${w.name}: hidden ${st.hidden} s (run ${st.hidRun}), head cut ${st.headCut} s, cover ${st.cover}, arm min ${st.minArm}, step ${st.maxStep}°, off ${st.maxOffSteady}°, pitch max ${st.maxPitch}, his turn ${st.heroTurn}°, inside ${st.inside}${st.door ? ', door-hold frames ' + st.door : ''}`);
}
const sum = results.reduce((a, r) => a + r.hidden, 0), hw = results.filter((r) => r.hidRun > 0.2);
const worst = [...results].sort((a, b) => b.hidRun - a.hidRun || b.hidden - a.hidden);
console.log(`TOTAL: ${results.length} walks, hidden ${sum.toFixed(2)} s in all, ${hw.length} walks hidden > 0.2 s at a stretch, longest ${worst[0]?.hidRun ?? 0} s (${worst[0]?.name ?? '-'})`);
console.log('worst:', worst.slice(0, 8).map((r) => `${r.name} ${r.hidRun}/${r.hidden}`).join('; '));
if (OUT) fs.writeFileSync(OUT, JSON.stringify({ settings: setup, walks: results }, null, 1));
if (SHOTS) {
  fs.mkdirSync(SHOTS, { recursive: true });
  // (SHOTFROM=<an earlier OUT json>: each picture at that run's most-covered frame, so before and after show him at the same step)
  const from = process.env.SHOTFROM ? JSON.parse(fs.readFileSync(process.env.SHOTFROM, 'utf8')).walks : results;
  const names = process.env.SHOTLIST ? process.env.SHOTLIST.split('|') : worst.slice(0, +(process.env.SHOTN || 4)).map((r) => r.name);
  for (const n of names) {
    const w = walks.find((x) => x.name === n), r = from.find((x) => x.name === n);
    if (!w) { console.log('no walk', n); continue; }
    await runWalk(w, r ? r.worst : Math.round(60 * 1.5));
    await ev(() => { CW.on = false; game.renderer.render(); });
    const file = path.join(SHOTS, n.replace(/[^a-z0-9]+/gi, '-').replace(/-+$/, '').toLowerCase() + '.jpg');
    await page.screenshot({ path: file, type: 'jpeg', quality: 80, timeout: 300000 });
    for (const k of ['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight']) await page.keyboard.up(k);
    console.log('shot', file);
  }
}
if (process.env.CHECK) {
  checkVisual(`the pipe never hides him (head and chest) longer than ${HID_MAX} s at a stretch`, (worst[0]?.hidRun ?? 0) <= HID_MAX, { longest: worst[0]?.hidRun, walk: worst[0]?.name });
  checkVisual(`the pipe hides him under ${HID_SUM} s over all ${results.length} walks`, sum <= HID_SUM, { hidden: +sum.toFixed(2) });
  check('never inside anything solid', results.every((r) => !r.inside), results.filter((r) => r.inside).map((r) => r.name));
}
await browser.close();
done();
