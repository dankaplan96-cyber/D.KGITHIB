// OWNERPLAY-1212 (the owner's play, 12.12: docs/world-polish.md rows 1-3). Three reports, each run as before (its
// switches) and as now; the old run must show the problem, the new one must not.
//  1. Chapter 4, Kesh market: Twinsen stuck beside Brosk under his stall's canvas, his head through it (photo
//     docs/world-polish/owner-ch4-brosk-stuck.jpg). Old: ?stall1212=old&pinch1212=old&awning1212=old.
//     a) a running jump at the counter, from in front and from each end: old lands inside the counter; new never;
//     b) Twinsen inside the counter beside Brosk (Brosk at his mark and at his wares stop), 8 headings, 1.5 s each:
//        old is pinned (some heading moves < 0.1 m); new moves on every heading and gets out on some heading;
//     c) talk to Brosk as a player does, walking at him from 5 m off (in front, the front corners, each end, behind)
//        until the Talk prompt is his, then E; then walk away 1.5 s: the talk starts, Twinsen stands on open ground
//        (no brick under him), and walks off after;
//     d) the camera during each talk: rays from the lens to Twinsen's chest and head and Brosk's head against every
//        drawn opaque mesh that is nobody's (a faded one is see-through, as drawn). New: the canvas never cuts them.
//  2. Chapter 3 to chapter 4 without a reload: in chapter 4 nobody spoke (text, no voices) until the page was
//     refreshed. Old: ?voice1212=old. The packs are served by this test's routes as a host with no ranges; the first
//     request of each chapter-4 pack never answers (a stalled fetch: a dropped connection, a laptop's network waking).
//     Chapter 3 by Continue (base-05), a few people talked to, the chapter's end played (the console, the crossing) to
//     chapter 4's play, then the people near Twinsen talked to, twice: old: their lines silent; new: voiced.
//  3. The end of chapter 3 (Zeelich, after Vesk's ship leaves): the console scene was said by Doran from his ship
//     57 m off and Baldino from across the platform, nothing but the objective sent Twinsen there. Old: ?console1212=old.
//     From base-05, the flags up to the shield, the talk with Vesk by E, the descent and launch stepped at 30 Hz,
//     Baldino's lines after it; then Twinsen walks from the pad to the console (P.go, as a player following the
//     objective): new: Baldino and Doran are seen walking there (no step over 1 m a frame in view; Doran sets off up
//     the boulevard once it or the console is in view) and wait on their spots, the console blinks; then Twinsen uses
//     the console: each line of Baldino's and Doran's is said from within 4 m of him (old: Baldino ~9 m, Doran ~57 m).
// PART=1|2|3 (default all), SIDE=old|new|both (default both). Captures (1280x720, the game's camera):
// captures/ownerplay1212/{1-brosk,2-voice,3-console}-{old,new}.png; tools/ownerplay1212-sheet.py makes sheet.jpg.
// Automated runtime only (SwiftShader, headless Chromium, routed voice responses): no listening was done here.
// SERVE=1 serves this checkout.
import { launch, open, checker, optional } from './lib/boot.mjs';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const { check, checkVisual, done } = checker({ info: 'always' });
const HERE = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.join(HERE, '..');
const CAP = path.join(ROOT, 'captures/ownerplay1212');
fs.mkdirSync(CAP, { recursive: true });
const PARTS = (process.env.PART || '1,2,3').split(',');
const SIDES = process.env.SIDE === 'old' ? ['old'] : process.env.SIDE === 'new' ? ['new'] : ['old', 'new'];
const fxAll = (f) => JSON.parse(fs.readFileSync(path.join(HERE, 'fixtures/campaign', f + '.save.json'), 'utf8')).origins.flatMap((o) => o.localStorage);
const fx = (f) => fxAll(f).find((kv) => kv.name === 'lba3_save_v1').value;

async function boot(q, fixture, { voice, save } = {}) {
  const L = await launch({ width: 1280, height: 720 });
  const { page, context } = L;
  if (voice) await voice(context);
  await context.addInitScript(() => { window.LBA_EN_ONLY = true; });
  await open(page, q);
  const kv = fxAll(fixture);
  await page.evaluate(({ kv, save }) => { for (const { name, value } of kv) if (/^lba3_save_v1$|^sunshard_settings_v1$/.test(name)) localStorage.setItem(name, value); if (save) localStorage.setItem('lba3_save_v1', save); }, { kv, save });
  await page.evaluate(async () => {
    const G = game; G.testFreeze = false; G.startContinue(); const t0 = performance.now();
    while ((G._loadingAreas || G.state !== 'play' || G.trans) && performance.now() - t0 < 300000) { await new Promise((r) => setTimeout(r, 100)); if (G.state === 'dialog' && !G._loadingAreas && !G.trans) G.input.taps.add('KeyE'); }
    G.testFreeze = true; P.settle();
  });
  return L;
}
// the camera judge (as camscene613's): rays from the lens to points, against every drawn opaque mesh that is nobody's
async function installLook(page) {
  await page.evaluate(async () => {
    const THREE = await import('three'), V = THREE.Vector3, G = game, cam = G.camera, ray = new THREE.Raycaster();
    const vis = (o) => { for (let p = o; p; p = p.parent) if (!p.visible) return false; return true; };
    window.__look = (pts) => {
      const chars = new Set(); for (const a of [G.hero, ...G.npcs]) if (a?.rig?.root) chars.add(a.rig.root);
      const isChar = (o) => { for (let p = o; p; p = p.parent) if (chars.has(p)) return true; return false; };
      const meshes = []; G.scene.traverse((o) => { if ((o.isMesh || o.isInstancedMesh || o.isBatchedMesh) && !isChar(o) && !o.isSprite) { const m = Array.isArray(o.material) ? o.material[0] : o.material; if (m && !m.transparent && m.opacity !== 0 && m.colorWrite !== false && vis(o)) meshes.push(o); } });
      cam.updateMatrixWorld();
      return pts.map(([x, y, z]) => {
        const p = new V(x, y, z), d = p.clone().sub(cam.position), L = d.length(); ray.set(cam.position, d.normalize()); ray.near = Math.max(0.12, cam.near); ray.far = L - 0.3;
        const hit = ray.intersectObjects(meshes, false)[0];
        const c = p.clone().project(cam);
        return { cut: hit ? (hit.object.name || hit.object.parent?.name || hit.object.type) + '@' + hit.distance.toFixed(1) : '', inFrame: Math.abs(c.x) <= 0.95 && Math.abs(c.y) <= 0.95 && c.z < 1 };
      });
    };
  });
}
const shot = async (page, name) => { await page.evaluate(() => { game.frame?.(1 / 60, true); game.renderer.render(); }); await page.screenshot({ path: path.join(CAP, name + '.png') }); };

// ------------------------------------------------------------------------------------------------ 1. Brosk's stall
async function part1(side) {
  const q = side === 'old' ? '?stall1212=old&pinch1212=old&awning1212=old' : '';
  const measure = () => {
    const G = game, h = G.hero, b = G.npcs.find((n) => n.def.id === 'dtrader'), D = G.regions.built('desert');
    const spot = D.npcSpots.trader, sx = G.regions.built('desert').group.position.x - 43.1, sz = spot.z + 1.4;   // (the counter's middle, kesh.js STALL.x: Brosk stands 1.4 m north of it, since DESERTHOUSES-2212 0.9 m east of that)
    const r2 = (v) => +v.toFixed(2);
    const y0 = G.physics.groundAt(sx, sz + 3, 50);
    const inCounter = () => Math.abs(h.pos.x - sx) < 1.45 && Math.abs(h.pos.z - sz) < 0.55;
    const put = (x, z, a) => { h.pos.set(x, y0, z); h.prevPos?.set?.(x, y0, z); h.onGround = true; h.vy = 0; h.vel?.set?.(0, 0); h.angle = a; h.sync?.(); h.setBehaviour('normal'); };
    const out = { inside: [], jumps: [] };
    // a) running jumps at the counter: from in front (south) and from each end, a few run-ups
    for (const [x, z, a] of [[sx, sz + 3.2, Math.PI], [sx - 0.8, sz + 3.0, Math.PI], [sx + 0.8, sz + 3.0, Math.PI], [sx - 3.6, sz, Math.PI / 2], [sx + 3.6, sz, -Math.PI / 2], [sx - 3.2, sz + 0.2, Math.PI / 2]]) {
      b.placeAt({ x: spot.x, z: spot.z, a: 0 });
      put(x, z, a); h.setBehaviour('athletic');
      let landedIn = false, maxY = 0;
      P.holdFor(['ArrowUp'], 0.35); P.holdFor(['ArrowUp', 'Space'], 0.05);
      for (let i = 0; i < 60; i++) { P.holdFor(['ArrowUp'], 1 / 30); maxY = Math.max(maxY, h.pos.y - y0); if (h.onGround && inCounter()) landedIn = true; }
      out.jumps.push({ from: [r2(x - sx), r2(z - sz)], landedIn, end: [r2(h.pos.x - sx), r2(h.pos.z - sz)], maxY: r2(maxY) });
      h.setBehaviour('normal');
    }
    // b) inside the counter beside Brosk (at his mark, at his wares stop): 8 headings, 1.5 s each
    for (const [bx, bz] of [[0, 0], [-0.7, 0.55]]) for (const [hx, hz] of [[0, -0.25], [-0.6, -0.25], [0.6, -0.3], [-1.2, -0.4]]) {
      const row = { brosk: [bx, bz], at: [hx, hz], d: [], out: [] };
      for (let k = 0; k < 8; k++) {
        b.placeAt({ x: spot.x + bx, z: spot.z + bz, a: 0 });
        const x = sx + hx, z = sz + hz; put(x, z, k * Math.PI / 4);
        P.holdFor(['ArrowUp'], 1.5);
        row.d.push(r2(Math.hypot(h.pos.x - x, h.pos.z - z))); row.out.push(!inCounter());
      }
      out.inside.push(row);
    }
    b.placeAt({ x: spot.x, z: spot.z, a: 0 });
    return out;
  };
  // (1b's old side on a page of its own, ?deserthouses2212=old: the fault was the two of them against the counter with
  //  Brosk at its middle, his mark until then. Only 1b: with the new mark 1a's jump still lands inside, with the old it may not)
  let insideOld = null;
  if (side === 'old') { const M = await boot(q + '&deserthouses2212=old', 'base-06'); insideOld = (await M.page.evaluate(measure)).inside; await M.browser.close(); }
  const { browser, page } = await boot(q, 'base-06');
  await installLook(page);
  const r = await page.evaluate(measure);
  if (insideOld) r.inside = insideOld;
  if (side === 'old') check('1a [old] reproduces: a running jump at the counter lands inside it', r.jumps.some((j) => j.landedIn), r.jumps);
  else check('1a [new] a running jump at the counter never lands inside it', !r.jumps.some((j) => j.landedIn), r.jumps);
  if (side === 'old') check('1b [old] reproduces: inside the counter beside Brosk, some heading does not move him (< 0.1 m)', r.inside.some((w) => w.d.some((d) => d < 0.1)), r.inside);
  else check('1b [new] inside the counter beside Brosk: every heading moves him (>= 0.2 m) and some heading takes him out', r.inside.every((w) => w.d.every((d) => d >= 0.2) && w.out.some(Boolean)), r.inside);
  // the picture: the running jump at the counter's middle from in front, 1 s after (old: inside it, under the canvas)
  await page.evaluate(() => {
    const G = game, h = G.hero, b = G.npcs.find((n) => n.def.id === 'dtrader'), spot = G.regions.built('desert').npcSpots.trader, sx = G.regions.built('desert').group.position.x - 43.1, sz = spot.z + 1.4;
    b.placeAt({ x: spot.x, z: spot.z, a: 0 }); b.track = null; b.controlled = true;
    const y0 = G.physics.groundAt(sx, sz + 3.2, 50);
    h.pos.set(sx + 0.3, y0, sz + 3.2); h.prevPos?.set?.(sx + 0.3, y0, sz + 3.2); h.onGround = true; h.vy = 0; h.angle = Math.PI; h.setBehaviour('athletic'); G.camRig.lba && (G.camRig.lba.init = false);
    P.holdFor(['ArrowUp'], 0.35); P.holdFor(['ArrowUp', 'Space'], 0.05);
    for (let i = 0; i < 45; i++) P.holdFor(['ArrowUp'], 1 / 30);
    h.setBehaviour('normal'); G.step(0.6); b.controlled = false;
  });
  await shot(page, `1-brosk-${side}`);
  // c, d) talk from each side; the camera during the talk; then walk away
  const talks = [];
  // (as a player: from 5 m off, turned to him, walking straight at him until the Talk prompt is his, then E)
  for (const [name, ang] of [['in front', 0], ['the front-west corner', -0.6], ['the front-east corner', 0.6], ['the west end', -Math.PI / 2], ['the east end', Math.PI / 2], ['behind, west', -2.4], ['behind, east', 2.4]]) {
    const dx = Math.sin(ang) * 5, dz = Math.cos(ang) * 5;
    const t = await page.evaluate(({ dx, dz }) => {
      const G = game, h = G.hero, b = G.npcs.find((n) => n.def.id === 'dtrader'), D = G.regions.built('desert'), spot = D.npcSpots.trader;
      const sx = G.regions.built('desert').group.position.x - 43.1, sz = spot.z + 1.4, r2 = (v) => +v.toFixed(2);
      // (Brosk held on his mark while Twinsen comes up: his round would take him to the water's edge meanwhile)
      b.placeAt({ x: spot.x, z: spot.z, a: 0 }); b.track = null; b.controlled = true;
      const x = spot.x + dx, z = spot.z + dz, y = G.physics.groundAt(x, z, 50);
      h.pos.set(x, y, z); h.prevPos?.set?.(x, y, z); h.onGround = true; h.vy = 0; h.setBehaviour('normal'); h.sync?.();
      P.face(b.pos.x, b.pos.z); G.camRig.lba && (G.camRig.lba.init = false); G.step(0.4);
      let tg = P.target();
      for (let i = 0; i < 60 && !(tg?.kind === 'npc' && tg.id === 'dtrader' && Math.hypot(h.pos.x - b.pos.x, h.pos.z - b.pos.z) < 2.5); i++) { P.face(b.pos.x, b.pos.z); P.holdFor(['ArrowUp'], 1 / 20); tg = P.target(); }
      b.controlled = false;
      P.tap('KeyE', 0.1);
      const talked = G.state === 'dialog' || G.state === 'shop';
      const looks = [];
      for (let i = 0; i < 45 && G.state === 'dialog'; i++) { G.step(1 / 30); if (i % 9 === 8) { const bh = b.rig?.j?.head ? b.rig.j.head.getWorldPosition(h.pos.clone()) : b.pos.clone().setY(b.pos.y + 2.2); looks.push(__look([[h.pos.x, h.pos.y + 1.0, h.pos.z], [h.pos.x, h.pos.y + 1.5, h.pos.z], [bh.x, bh.y, bh.z]])); } }
      const at = { p: [r2(h.pos.x - sx), r2(h.pos.z - sz)], brick: r2(G.physics.overlapAt(h.pos.x, h.pos.z, h.pos.y, h.radius)), inCounter: Math.abs(h.pos.x - sx) < 1.45 && Math.abs(h.pos.z - sz) < 0.55 };
      return { tg: tg?.id ?? tg?.kind ?? null, talked, looks, at, d: r2(Math.hypot(h.pos.x - b.pos.x, h.pos.z - b.pos.z)) };
    }, { dx, dz });
    if (name === 'in front') await shot(page, `1-talk-${side}`);
    if (process.env.SHOTDIR) { await page.evaluate(() => { game.frame?.(1 / 60, true); game.renderer.render(); }); await page.screenshot({ path: path.join(process.env.SHOTDIR, `1c-${side}-${name.replace(/[^a-z]+/g, '-')}.png`) }); }
    const after = await page.evaluate(() => {
      const G = game, h = G.hero, b = G.npcs.find((n) => n.def.id === 'dtrader');
      P.settle(); G.step(0.3);
      h.angle = Math.atan2(h.pos.x - b.pos.x, h.pos.z - b.pos.z);
      const x = h.pos.x, z = h.pos.z; P.holdFor(['ArrowUp'], 1.5);
      return { moved: +Math.hypot(h.pos.x - x, h.pos.z - z).toFixed(2), st: G.state };
    });
    talks.push({ name, ...t, after });
  }
  for (const t of talks) check(`1c [${side}] talk to Brosk from ${t.name}: the talk starts, Twinsen on open ground, walks away after`, t.talked && !t.at.inCounter && t.at.brick <= 0.05 && t.after.moved > 0.8, { tg: t.tg, d: t.d, at: t.at, after: t.after });
  const canvasCuts = talks.map((t) => ({ name: t.name, cuts: t.looks.flatMap((l) => l.map((p) => p.cut)).filter((c) => /stall awning/i.test(c)), all: [...new Set(t.looks.flatMap((l) => l.map((p) => p.cut)).filter(Boolean))], inFrame: t.looks.every((l) => l[0].inFrame) }));
  if (side === 'new') checkVisual('1d [new] during each talk the canvas never hides Twinsen or Brosk (and Twinsen is in the frame)', canvasCuts.every((c) => !c.cuts.some((x) => /stall awning/.test(x)) && c.inFrame), canvasCuts);
  else check('1d [old] reproduces: during a talk something drawn cuts the line to Twinsen or Brosk (the canvas, in the draw batch)', canvasCuts.some((c) => c.all.length), canvasCuts);
  // a save made standing inside the counter beside Brosk (an old save may hold one), loaded: he walks out
  if (side === 'new') {
    const save = await page.evaluate(() => {
      const G = game, h = G.hero, b = G.npcs.find((n) => n.def.id === 'dtrader'), spot = G.regions.built('desert').npcSpots.trader, sx = G.regions.built('desert').group.position.x - 43.1, sz = spot.z + 1.4;
      P.settle(); b.placeAt({ x: spot.x, z: spot.z, a: 0 });
      const y = G.physics.groundAt(sx, sz + 3, 50); h.pos.set(sx - 0.6, y, sz - 0.25); h.prevPos?.set?.(sx - 0.6, y, sz - 0.25); h.onGround = true; h.vy = 0;
      G.save(false); return localStorage.getItem('lba3_save_v1');
    });
    await browser.close();
    const L2 = await boot(q, 'base-06', { save });
    const re = await L2.page.evaluate(() => {
      const G = game, h = G.hero, spot = G.regions.built('desert').npcSpots.trader, sx = G.regions.built('desert').group.position.x - 43.1, sz = spot.z + 1.4, r2 = (v) => +v.toFixed(2);
      const at = [r2(h.pos.x - sx), r2(h.pos.z - sz)], out = [];
      for (const a of [0, Math.PI / 2, Math.PI, -Math.PI / 2]) { const x = h.pos.x, z = h.pos.z; h.angle = a; P.holdFor(['ArrowUp'], 1.0); out.push(r2(Math.hypot(h.pos.x - x, h.pos.z - z))); }
      return { at, moved: out, inCounter: Math.abs(h.pos.x - sx) < 1.45 && Math.abs(h.pos.z - sz) < 0.55 };
    });
    check('1e [new] a save made inside the counter, loaded: he is out of it and walks away (two or more of four headings move him over 1 m; into the counter or Brosk he is stopped)', re.moved.filter((d) => d > 1).length >= 2 && !re.inCounter, re);
    await L2.browser.close();
    return;
  }
  await browser.close();
}

// ------------------------------------------------------------------------------------------------ 2. ch4 voices
async function part2(side) {
  const q = side === 'old' ? '?voice1212=old' : '';
  optional(/assets\/voice-el\/(?!pack-)[^/?]+\.mp3/, 'a line file answered 404, as on the published builds (only the packs ship)');
  const HUNG = new Set(), reqs = [];
  const voice = async (context) => {
    await context.route(/assets\/voice-el\/[^/?]+\.mp3(\?.*)?$/, async (route) => {
      const url = new URL(route.request().url()), f = url.pathname.split('/').pop();
      if (!f.startsWith('pack-')) return route.fulfill({ status: 404, body: '' });
      reqs.push(f);
      // (a stalled fetch: the first request of each chapter-4 pack is never answered)
      if (/^pack-dig-/.test(f) && !HUNG.has(f)) { HUNG.add(f); return; }
      const buf = fs.readFileSync(path.join(ROOT, 'assets/voice-el', f));
      await new Promise((r) => setTimeout(r, buf.length / 3e6 * 1000));
      return route.fulfill({ status: 200, body: buf, headers: { 'content-type': 'audio/mpeg' } });
    });
  };
  const { browser, page } = await boot(q, 'base-05', { voice });
  await page.evaluate(() => { game.testFreeze = false; });
  const talkNear = (label) => page.evaluate(async (label) => {
    const G = game, B = G.audio.babble, h = G.hero, w = (ms) => new Promise((r) => setTimeout(r, ms));
    const list = G.npcs.filter((n) => n.present && !n.ambient && n.pos && !n.def.noTalk && n.rig?.root?.visible && Math.hypot(n.pos.x - h.pos.x, n.pos.z - h.pos.z) < 60).sort((a, b) => Math.hypot(a.pos.x - h.pos.x, a.pos.z - h.pos.z) - Math.hypot(b.pos.x - h.pos.x, b.pos.z - h.pos.z));
    const out = [];
    for (const n of list.slice(0, 3)) {
      h.pos.set(n.pos.x + Math.sin(n.angle) * 1.4, n.pos.y, n.pos.z + Math.cos(n.angle) * 1.4); h.angle = Math.atan2(n.pos.x - h.pos.x, n.pos.z - h.pos.z); h.onGround = true; await w(400);
      const n0 = B.heardN; G.input.taps.add('KeyE'); await w(300);
      for (let k = 0; k < 12 && G.state === 'dialog'; k++) { await w(2600); G.input.taps.add('KeyE'); await w(200); }
      for (let k = 0; k < 20 && G.state !== 'play'; k++) { await w(500); G.input.taps.add('KeyE'); }
      out.push({ id: n.def.id, heard: B.heard.filter((e) => e.i >= n0).map((e) => e.how + (e.why ? ':' + e.why : '')) });
    }
    return { label, ch: G.flags.chapterKey, out };
  }, label);
  const ch3 = await talkNear('ch3');
  const cross = await page.evaluate(async () => {
    const G = game, f = G.flags, w = (ms) => new Promise((r) => setTimeout(r, ms));
    Object.assign(f, { c2_started: true, c2_plan: true, c2_planTaken: true, c2_planBack: true, c2_cyl: true, c2_okuOK: true, c2_naraSaw: true, c2_cog: true, c2_mill_north: true, c2_mill_east: true, c2_mill_south: true, c2_key: true, c2_zoeStart: true, c2_broadcast: true, c2_shield: true, c2_veskDown: true });
    G.story.applyFlags(); G.story.refreshCast(); await w(500);
    G.story.cur.toShell();
    const t0 = performance.now();
    while (performance.now() - t0 < 400000) {
      await w(700);
      if (G.state === 'dialog' || G.state === 'cinematic' || G.state === 'cutscene') { await w(1800); G.input.taps.add('KeyE'); }
      if (G.flags.chapterKey === 'dig' && G.state === 'play' && !G.trans && !G._loadingAreas) break;
    }
    return { ch: G.flags.chapterKey, st: G.state, s: Math.round((performance.now() - t0) / 1000) };
  });
  await page.waitForTimeout(3000);
  const a = await talkNear('ch4');
  await page.evaluate(() => { game.testFreeze = true; game.step(0.1); });
  await shot(page, `2-voice-${side}`);
  await page.evaluate(() => { game.testFreeze = false; });
  await page.waitForTimeout(12000);
  const b = await talkNear('ch4-again');
  const count = (r) => { const all = r.out.flatMap((o) => o.heard); return { real: all.filter((x) => x === 'real').length, silent: all.filter((x) => /^silent/.test(x)).length, all: all.length }; };
  const ca = count(a), cb = count(b);
  check(`2 [${side}] chapter 3 to 4 without a reload, ch4 reached`, cross.ch === 'dig' && cross.st === 'play', { cross, ch3: count(ch3) });
  if (side === 'old') check('2 [old] reproduces: with a stalled pack fetch, chapter 4\'s lines stay silent (most of them, even 12 s on)', ca.silent > ca.real && cb.silent > cb.real, { first: ca, again: cb, a: a.out, b: b.out });
  else check('2 [new] with a stalled pack fetch, chapter 4\'s lines are voiced (most at once, all but a few 12 s on)', ca.real >= ca.silent && cb.real >= Math.max(1, cb.all - 1), { first: ca, again: cb, a: a.out, b: b.out, reqs: reqs.filter((f) => /dig/.test(f)).length });
  await browser.close();
}

// ------------------------------------------------------------------------------------------------ 3. the console
async function part3(side) {
  const q = side === 'old' ? '?console1212=old' : '';
  const { browser, page } = await boot(q, 'base-05');
  await page.evaluate((dbg) => {
    if (dbg) window.__dbg3 = [];
    const G = game, f = G.flags;
    Object.assign(f, { c2_started: true, c2_plan: true, c2_planTaken: true, c2_planBack: true, c2_cyl: true, c2_okuOK: true, c2_naraSaw: true, c2_cog: true, c2_mill_north: true, c2_mill_east: true, c2_mill_south: true, c2_key: true, c2_zoeStart: true, c2_broadcast: true });
    G.story.applyFlags(); G.step(0.3); G.story.cur.shieldDown(true); G.step(0.3); P.settle();
    const v = G.npcs.find((n) => n.def?.id === 'vesk'), h = G.hero;
    G.revealForce = true;
    h.pos.set(v.pos.x + Math.sin(v.angle) * 1.4, v.pos.y, v.pos.z + Math.cos(v.angle) * 1.4); h.onGround = true; h.vy = 0;
    h.angle = Math.atan2(v.pos.x - h.pos.x, v.pos.z - h.pos.z); G.camRig.lba.init = false; G.step(0.5);
    P.tap('KeyE', 0.05);
  }, !!process.env.DBG3);
  // the talk, the descent, the launch, Baldino's lines after it (every frame: who moved how far, seen or not)
  await page.evaluate(() => {
    const G = game, C = G.rooms.zeelich.platform.console, r1 = (v) => +v.toFixed(1);
    const npc = (id) => G.npcs.find((n) => n.def?.id === id);
    const T = (window.__t3 = { jumps: [], seenWalk: { baldino: 0, doran: 0 }, blinks: 0, last: {}, playT: 0, after: false, balSaid: false });
    const b0 = G.particles.burst.bind(G.particles);
    G.particles.burst = (x, y, z, col, ...rest) => { if (col === '#9fe8ff' && Math.hypot(x - C.x, z - C.z) < 0.5) T.blinks++; return b0(x, y, z, col, ...rest); };
    if (window.__dbg3) for (const id of ['baldino', 'doran']) { const n = npc(id), pa = n.placeAt.bind(n); n.placeAt = (q) => { if (G.flags.c2_veskDown && Math.hypot(q.x - n.pos.x, q.z - n.pos.z) > 1) __dbg3.push([id, r1(T.playT), r1(q.x - C.x), r1(q.z - C.z), new Error().stack.split('\n').slice(2, 6).map((x) => x.trim().replace(/^at /, '').replace(/https?:\/\/[^/]+\//, '')).join(' < ')]); return pa(q); }; }
    const step0 = G.step.bind(G);
    G.step = (dt) => {
      const r = step0(dt);
      const inPlay = G.flags.c2_veskDown && G.state === 'play' && !G.cutscene && !G.trans;
      for (const id of ['baldino', 'doran']) {
        const n = npc(id); if (!n) continue; const p = n.present ? [n.pos.x, n.pos.z] : null, l = T.last[id];
        if (inPlay && p && l) {
          const d = Math.hypot(p[0] - l[0], p[1] - l[1]);
          const seen = G.story.seen({ x: l[0], z: l[1] }) || G.story.seen(n.pos);
          // (a move in view behind POPIN-240's fade-in — someone arriving where the player sees: popin240.js — is no pop)
          const fading = (n.rig?.mesh?.material?.fade240?.value ?? 1) < 0.99;
          if (d > 1.0) T.jumps.push([r1(T.playT), id, r1(d), !seen ? 'out of view' : fading ? 'faded in' : 'in view', [r1(l[0] - C.x), r1(l[1] - C.z)], [r1(p[0] - C.x), r1(p[1] - C.z)], G.state]);
          else if (d > 0.005 && seen) T.seenWalk[id]++;
        }
        T.last[id] = p;
      }
      if (inPlay) T.playT += dt;
      return r;
    };
    // (to the end of Baldino's lines after the launch: a line of his said after Vesk is down, then play)
    for (let i = 0; i < 30 * 150; i++) {
      if (G.state === 'dialog' && i % 30 === 29) { if (G.flags.c2_veskDown && /^(baldino|balradio)$/.test(G.speaker?.def?.id ?? '')) T.balSaid = true; G.input.taps.add('KeyE'); }
      if (T.balSaid && G.state === 'play' && !G.trans) break;
      G.step(1 / 30);
    }
    for (let i = 0; i < 30; i++) G.step(1 / 30);
  });
  // (a save made here, after the launch and Baldino's lines: loaded at the end)
  const saved = await page.evaluate(() => { game.save(false); return localStorage.getItem('lba3_save_v1'); });
  // a player follows the objective: walks from the pad to the console (P.go), as the two go there
  const r = await page.evaluate(() => {
    const G = game, C = G.rooms.zeelich.platform.console, T = window.__t3, r1 = (v) => +v.toFixed(1);
    const npc = (id) => G.npcs.find((n) => n.def?.id === id);
    const d = (id) => { const n = npc(id); return n?.present ? r1(Math.hypot(n.pos.x - C.x, n.pos.z - C.z)) : null; };
    const start = { baldino: d('baldino'), doran: d('doran'), hero: r1(Math.hypot(G.hero.pos.x - C.x, G.hero.pos.z - C.z)) };
    const go = P.go(C.x - 1.4, C.z - 0.4, { tol: 0.6 });
    const heroGo = r1(Math.hypot(G.hero.pos.x - C.x, G.hero.pos.z - C.z));
    const atArrive = { baldino: d('baldino'), doran: d('doran') };
    // (he looks round the console a moment: up to 20 s, until both stand on their spots by it, new; 6 s, old)
    const spotD = (id) => { const n = npc(id), p = G.story.cur.conSpot?.(id); return n?.present && p ? r1(Math.hypot(n.pos.x - p.x, n.pos.z - p.z)) : null; };
    for (let i = 0; i < 20 * 30; i++) { if (i > 6 * 30 && (!G.story.cur.conSpot || (spotD('baldino') < 0.8 && spotD('doran') < 0.8))) break; G.step(1 / 30); }
    return { start, go: go.r, heroGo, dbg: window.__dbg3 || null, atArrive, at: { baldino: d('baldino'), doran: d('doran') }, onSpot: { baldino: spotD('baldino'), doran: spotD('doran') }, jumps: T.jumps, seenWalk: T.seenWalk, blinks: T.blinks, playT: r1(T.playT), obj: G.story.objective?.() ?? null };
  });
  await shot(page, `3-console-${side}`);
  // Twinsen uses the console: the scene's lines and how far each speaker is from him
  const s = await page.evaluate(() => {
    const G = game, h = G.hero, C = G.rooms.zeelich.platform.console, r1 = (v) => +v.toFixed(1);
    const lines = [], say0 = G.say;
    // (each line as it is said: its speaker and how far from Twinsen they stand)
    G.say = function (name, text, done, speaker, ...rest) {
      const sp = speaker && speaker !== h ? speaker : null;
      lines.push([String(name).replace(/^n_/, ''), sp?.def?.id ?? null, sp?.pos ? r1(Math.hypot(sp.pos.x - h.pos.x, sp.pos.z - h.pos.z)) : null, String(Array.isArray(text) ? text[0] : text).slice(0, 36)]);
      return say0.call(this, name, text, done, speaker, ...rest);
    };
    P.face(C.x, C.z); const tg = P.target(); P.tap('KeyE', 0.05);
    for (let i = 0; i < 30 * 120 && G.flags.chapterKey !== 'dig' && !G.flags.c2_done; i++) { if (G.state === 'dialog' && i % 30 === 29) G.input.taps.add('KeyE'); G.step(1 / 30); }
    G.say = say0;
    return { tg: tg?.kind ?? null, hero: r1(Math.hypot(h.pos.x - C.x, h.pos.z - C.z)), lines };
  });
  console.log('walk', JSON.stringify(r));
  const far = s.lines.filter((l) => /^(baldino|doran)$/.test(l[0]) && !(l[2] <= 4));
  check(`3 [${side}] the console scene: lines said`, s.lines.length >= 5, s);
  if (side === 'old') check('3 [old] reproduces: a console-scene line of Baldino\'s or Doran\'s is said from more than 4 m off', far.length > 0, { far, at: r.at });
  else {
    check('3 [new] after the launch Baldino and Doran walk to the console (seen walking; no step over 1 m a frame in view but a fade-in) and wait on their spots by it (< 0.8 m)', !r.jumps.some((j) => j[3] === 'in view') && r.onSpot.baldino != null && r.onSpot.baldino < 0.8 && r.onSpot.doran != null && r.onSpot.doran < 0.8 && r.seenWalk.baldino > 0 && r.seenWalk.doran > 0, r);
    check('3 [new] the console blinks while it waits', r.blinks >= 10, { blinks: r.blinks, playT: r.playT });
    check('3 [new] every console-scene line of Baldino\'s and Doran\'s is said from within 4 m of Twinsen', !far.length && s.lines.some((l) => l[0] === 'doran' && l[1] === 'doran'), s.lines);
  }
  await browser.close();
  if (side === 'new') {
    // the save made after the launch, loaded: both stand by the console; the scene from there
    const L2 = await boot(q, 'base-05', { save: saved });
    const re = await L2.page.evaluate(() => {
      const G = game, h = G.hero, C = G.rooms.zeelich.platform.console, r1 = (v) => +v.toFixed(1);
      const npc = (id) => G.npcs.find((n) => n.def?.id === id), spotD = (id) => { const n = npc(id), p = G.story.cur.conSpot(id); return n?.present ? r1(Math.hypot(n.pos.x - p.x, n.pos.z - p.z)) : null; };
      const onSpot = { baldino: spotD('baldino'), doran: spotD('doran') };
      P.go(C.x - 1.4, C.z - 0.4, { tol: 0.6 }); P.face(C.x, C.z);
      const lines = [], say0 = G.say;
      G.say = function (name, text, done, speaker, ...rest) { const sp = speaker && speaker !== h ? speaker : null; lines.push([String(name).replace(/^n_/, ''), sp?.pos ? r1(Math.hypot(sp.pos.x - h.pos.x, sp.pos.z - h.pos.z)) : null]); return say0.call(this, name, text, done, speaker, ...rest); };
      const tg = P.target(); P.tap('KeyE', 0.05);
      for (let i = 0; i < 30 * 120 && !G.flags.c2_done; i++) { if (G.state === 'dialog' && i % 30 === 29) G.input.taps.add('KeyE'); G.step(1 / 30); }
      G.say = say0;
      return { ch: G.flags.chapterKey, veskDown: !!G.flags.c2_veskDown, onSpot, tg: tg?.kind ?? null, lines, done: !!G.flags.c2_done };
    });
    const far2 = re.lines.filter((l) => /^(baldino|doran)$/.test(l[0]) && !(l[1] <= 4));
    check('3r [new] the save made after the launch, loaded: Baldino and Doran on their spots by the console; the scene said there in person', re.veskDown && re.onSpot.baldino < 0.8 && re.onSpot.doran < 0.8 && re.done && !far2.length && re.lines.some((l) => l[0] === 'doran'), re);
    await L2.browser.close();
  }
}

for (const side of SIDES) {
  if (PARTS.includes('1')) await part1(side);
  if (PARTS.includes('3')) await part3(side);
  if (PARTS.includes('2')) await part2(side);
}
done();
