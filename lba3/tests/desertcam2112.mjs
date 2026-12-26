// DESERTCAM-2112 (registry row 414; docs/lba-maturity/DESERTCAM-2112.md): the follow camera's fixes on Desert Island in
// chapter 4, at the user's settings (Follow, Medium, Classic; tests/lib/camwalk.js), 960×540, 60 fps. Per fix, the lines
// from the camera (past its near plane) to Twinsen's head (1.55 m) and chest (1.0 m) are tested against the drawn opaque
// triangles round him (camwalk.js CW.tris; a faded face, opacity under 0.9, lets the line through): "hidden" is both cut.
//   1. Out of the sand-horn's cave (S184, monsterroom): in by its mouth, out again, Up held 1.6 s, then standing 1 s:
//      never hidden, the camera never behind a drawn face (inside the crag); the crag's three camera volumes are there.
//   2. In through the research post's gate under its sign: from just inside the gate's line into the yard (Up 4 s, Up+Left 1 s, Up 2 s, stand 1 s):
//      hidden no longer than 0.1 s at a stretch; the sign is its own mesh and fades while it crosses the line.
//   3. ?desertcam2112=old: neither (the crag hides him for 0.5 s or more coming out; the sign never fades).
// From lba3/: SERVE=1 node tests/desertcam2112.mjs. Automated runtime (SwiftShader); placement before each door and walk is
// staged, the walking itself is keys through the game's own listener.
import { launch, open, menu, checker } from './lib/boot.mjs';
import { fileURLToPath } from 'node:url';
const { check, done } = checker({ info: 'always' });
const CAMWALK = fileURLToPath(new URL('./lib/camwalk.js', import.meta.url));

// the drawn-line test (page side): DC.sight() → [head cut by, chest cut by] ('' clear); each CW frame gets f.dh (both cut)
const DRAWN = `(() => {
  const G = window.game, C = G.camRig, cam = G.camera, DC = (window.DC = {});
  const hit = (o, d, L, T) => {
    const e1x = T.b.x - T.a.x, e1y = T.b.y - T.a.y, e1z = T.b.z - T.a.z, e2x = T.c.x - T.a.x, e2y = T.c.y - T.a.y, e2z = T.c.z - T.a.z;
    const px = d.y * e2z - d.z * e2y, py = d.z * e2x - d.x * e2z, pz = d.x * e2y - d.y * e2x, det = e1x * px + e1y * py + e1z * pz;
    if (Math.abs(det) < 1e-9) return false; const inv = 1 / det;
    const tx = o.x - T.a.x, ty = o.y - T.a.y, tz = o.z - T.a.z, u = (tx * px + ty * py + tz * pz) * inv; if (u < 0 || u > 1) return false;
    const qx = ty * e1z - tz * e1y, qy = tz * e1x - tx * e1z, qz = tx * e1y - ty * e1x, v = (d.x * qx + d.y * qy + d.z * qz) * inv; if (v < 0 || u + v > 1) return false;
    const t = (e2x * qx + e2y * qy + e2z * qz) * inv; return t > 0 && t < L;
  };
  DC.cut = (a, b) => {
    const D = CW.tri; if (!D) return '';
    const dx = b.x - a.x, dy = b.y - a.y, dz = b.z - a.z, L = Math.hypot(dx, dy, dz); if (L < 0.1) return '';
    const d = { x: dx / L, y: dy / L, z: dz / L }, seen = new Set(), n = Math.ceil(L / 0.5);
    for (let s = 0; s <= n; s++) {
      const x = a.x + dx * s / n, z = a.z + dz * s / n;
      for (const di of [-1, 0, 1]) for (const dj of [-1, 0, 1]) for (const ti of D.grid.get(D.key(Math.floor(x / D.cell) + di, Math.floor(z / D.cell) + dj)) || []) {
        if (seen.has(ti)) continue; seen.add(ti); const T = D.tris[ti];
        if (T.mat.transparent && T.mat.opacity < 0.9) continue;
        if (hit(a, d, L - 0.15, T)) return T.name || '?';
      }
    }
    return '';
  };
  DC.sight = () => {
    const c = cam.position, h = G.hero.pos, near = cam.near;
    return [1.55, 1.0].map((hy) => { const b = { x: h.x, y: h.y + hy, z: h.z }, dx = b.x - c.x, dy = b.y - c.y, dz = b.z - c.z, L = Math.hypot(dx, dy, dz);
      return DC.cut({ x: c.x + dx / L * near, y: c.y + dy / L * near, z: c.z + dz / L * near }, b); });
  };
  const up = C.update.bind(C);
  C.update = (...args) => { const n0 = CW.F.length; up(...args); if (CW.F.length > n0) { const f = CW.F[CW.F.length - 1], [a, b] = DC.sight(); f.dh = !!(a && b); f.dw = a || b; } };
  DC.stats = (F) => { let n = 0, run = 0, max = 0, who = ''; for (const f of F) { if (f.dh) { n++; run++; if (run > max) { max = run; who = f.dw; } } else run = 0; } return { hidden: n, hiddenRun: max, who }; };
})();`;

async function run(q) {
  const { browser, page } = await launch({ width: 960, height: 540 });
  const ev = (f, a) => page.evaluate(f, a);
  await open(page, '?nocine' + q); await menu(page, 'new');
  await ev(async () => { await game.regions.buildAsync(['desert'], 'test'); });
  await page.addScriptTag({ path: CAMWALK });
  const setup = await ev(() => CW.setup());
  await page.addScriptTag({ content: DRAWN });
  // chapter 4 by its flags (as tests/desertrooms2112.mjs)
  await ev(() => { const G = game; P.settle();
    Object.assign(G.flags, { prologueDone: true, intro: true, chapter: 1, chapterKey: 'project', c1_started: true, c1_done: true, c1_radio: true, c1_veskGone: true, c1_plan: true });
    G.hero.hasBall = true; G.story.nextChapter(); P.settle();
    Object.assign(G.flags, { c2_plan: true, c2_planBack: true, c2_okuOK: true, c2_cog: true, c2_cyl: true, c2_key: true, c2_broadcast: true, c2_shield: true, c2_veskDown: true });
    G.story.cur.toShell(); P.settle(); G.step(1.5); P.settle(); });
  const keys = async (seq) => { for (const [k, t] of seq) { for (const x of k) await page.keyboard.down(x); await ev((t) => CW.step(t, 60), t); for (const x of k) await page.keyboard.up(x); } };
  const out = { setup, chapter: await ev(() => game.flags.chapterKey) };

  // 1. S184: before its mouth (2 m out, facing it), in by Up, out by the room's way out; then Up 1.6 s and standing 1 s
  out.cave = await ev(() => {
    const G = game, d = G.story.doors().find((e) => e.room === 'monsterroom');
    if (!d) return { fail: 'no S184 door' };
    const a = -Math.PI / 2, x = d.x + Math.sin(a) * 2.2, z = d.z + Math.cos(a) * 2.2;   // (the mouth faces west)
    CW.place({ room: 'desert', x, z, a: a + Math.PI, y: d.y });
    CW.tris({ x0: d.x - 30, x1: d.x + 30, z0: d.z - 30, z1: d.z + 30 });
    for (let i = 0; i < 40 && G.room?.id === 'desert' && !G.trans; i++) P.holdFor(['ArrowUp'], 0.1);
    P.release(); for (let i = 0; i < 30 && G.trans; i++) G.step(0.1); P.settle();
    if (G.room?.id !== 'monsterroom') P.through(d.x, d.z);
    if (G.room?.id !== 'monsterroom') return { fail: 'not in: ' + G.room?.id };
    for (let i = 0; i < 20; i++) G.frame(1 / 30, false);
    const e = G.room.exits.filter((q) => !q.room || G.rooms[q.room]?.outdoor).sort((p, q) => Math.hypot(p.x - G.hero.pos.x, p.z - G.hero.pos.z) - Math.hypot(q.x - G.hero.pos.x, q.z - G.hero.pos.z))[0];
    CW.start(); P.through(e.x, e.z); P.release();
    return { room: G.room?.id, vols: G.rooms.desert.desertCam2112?.crag?.length ?? 0 };
  });
  if (!out.cave.fail) {
    await keys([[['ArrowUp'], 1.6], [[], 1.0]]);
    out.cave = { ...out.cave, ...(await ev(() => { const F = CW.F, S = CW.stop(); return { ...DC.stats(F), frames: F.length, behindFace: S.behindFace, backWho: S.backWho, seenLost: S.unseenMax, vols: game.rooms.desert.desertCam2112?.crag?.length ?? 0 }; })) };
  }

  // 2. the research post's gate: from just inside the gate's line into the yard, the camera trailing through the board
  out.post = await ev(async () => {
    const { POST } = await import('./src/game/desert1812/extras.js');
    const G = game, R = G.rooms.desert, rd = R.reads.find((r) => r.id === 'post');
    if (!rd) return { fail: 'no post read spot' };
    const sg = R.desertCam2112?.sign || null;
    // (just inside the gate's line, 1.5 m north of it, walking into the yard away from the sign: the camera trails him
    //  from outside the fence, through the board — the probe's spot that showed it, DESERTCAM-2112.md; the old build's merged
    //  board stands at the same place, desert.js POST.x0 − 0.1)
    const ox = R.group.position.x, sx = ox + POST.x0, sz = POST.gateZ + 1.5, tx = ox + POST.x0 + 8.8, tz = POST.gateZ + 4.6;
    CW.place({ room: 'desert', x: sx, z: sz, a: Math.atan2(tx - sx, tz - sz) });
    CW.tris({ x0: rd.x - 30, x1: rd.x + 30, z0: rd.z - 30, z1: rd.z + 30 });
    window.__minOp = 1; const m = sg?.material;
    const up = G.camRig.update.bind(G.camRig); G.camRig.update = (...a) => { up(...a); if (m) window.__minOp = Math.min(window.__minOp, m.transparent ? m.opacity : 1); };
    CW.start();
    return { sign: !!sg, own: !!sg && sg.parent === R.group && sg.userData.keep === true };
  });
  if (!out.post.fail) {
    await keys([[['ArrowUp'], 4], [['ArrowUp', 'ArrowLeft'], 1.0], [['ArrowUp'], 2], [[], 1]]);
    out.post = { ...out.post, ...(await ev(() => { const F = CW.F; CW.stop(); const h = game.hero.pos, o = game.rooms.desert.group.position; return { ...DC.stats(F), frames: F.length, minOpacity: +window.__minOp.toFixed(2), end: [+(h.x - o.x).toFixed(1), +(h.z - o.z).toFixed(1)] }; })) };
  }
  await browser.close();
  return out;
}

const a = await run('');
console.log('NEW ' + JSON.stringify(a));
check('the user\'s settings (Follow, Medium, Classic) and chapter 4', a.setup.cam === 'follow' && a.setup.dist === 'medium' && a.setup.controls === 'classic' && a.chapter === 'dig', { setup: a.setup, chapter: a.chapter });
check('S184 way out: the crag\'s three camera volumes are there', a.cave.vols === 3, a.cave);
check('S184 way out: back on the island, walked away 1.6 s and stood 1 s; the camera\'s line to his head or chest never cut by a drawn face; never behind the crag', !a.cave.fail && a.cave.room === 'desert' && a.cave.frames > 120 && a.cave.hidden === 0 && a.cave.behindFace === 0, a.cave);
check('research post gate: the sign is its own mesh, kept out of the merges', a.post.sign && a.post.own, a.post);
check('research post gate: walking into the yard, the camera trailing through the board; hidden no longer than 6 frames at a stretch; the sign faded (opacity < 0.5) while across the line', !a.post.fail && a.post.frames > 150 && a.post.hiddenRun <= 6 && a.post.minOpacity < 0.5, a.post);

const o = await run('&desertcam2112=old');
console.log('OLD ' + JSON.stringify(o));
check('?desertcam2112=old: no crag volumes; S184 way out hidden by the rock 0.5 s or more (as before)', o.cave.vols === 0 && o.cave.hiddenRun >= 30, o.cave);
check('?desertcam2112=old: the post\'s sign not faded (none of it); he is hidden behind it 0.5 s or more (as before)', !o.post.sign && o.post.minOpacity === 1 && o.post.hiddenRun >= 30, o.post);
done();
