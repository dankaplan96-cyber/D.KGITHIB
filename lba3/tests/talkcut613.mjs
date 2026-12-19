// TALKCUT-613 (feedback-guard TALKVIEW, intermittent: ch04 "weaver cut by a drawBatch", ch10 "brix cut by townMerged"):
// the talk camera never frames the speaker's face behind merged geometry (camera.js TALKCUT613). Two faces the guard
// found hidden, each talked to as the guard's TALKVIEW talks (Twinsen 1.4 m in front, the game's own talk shot, the
// speaker set, 1.5 s of frames, story kept still) from several talk starts, then judged as the guard judges (five rays
// from the lens to the face against every drawn opaque mesh that is nobody's: 3 cut = hidden; the face in the frame).
//   A  chapter 4, Lumi at her loom on Desert Island, seen as a player sees her (posed in view: she works bent into the
//      loom, workhands.js). Her favoured shot is none (the loom's box over her face from every side the face turns to),
//      so the two-shot is taken; before it each talk start's camera comes from Twinsen turned another way first (the
//      way the camera stood before the talk is what chose the two-shot's side: the flake).
//   A2 the same starts through the game's own talk (E pressed: her line read; she stops work, stands and turns to him,
//      after the shot was searched for: the two-shot's look again FV_CHECK s on).
//   With the fix: no start hidden or out of the frame. PART=old (`?talkcut613=old`): the same starts, and at least one
//   is hidden in A (the check sees what it fixes: proof, not a fault); A2 measured.
//   B  measured, not judged: chapter 10 (staged by flags as feedback-guard stages it), Brix held at his round's
//      `brix_warm` stop where the guard found him. His head is inside the shop window's awning (merged into Citadel's
//      townMerged): hidden from every start either way. Printed: the starts, and whether the batch rays see the awning
//      from the shot (false under old: it was not asked; true with the fix). A stop to move, not a shot to find.
// Captures (SHOTS=0 to skip): captures/talkcut613/{weaver,brix}-{old,new}.png, the talk shot of the first start hidden
// under old, and of the same start with the fix, as drawn. PART=new|old|both (default both: old, then new, one browser
// after the other; PART=new alone pictures its first start).
// Automated runtime only (SwiftShader). SERVE=1 serves this checkout.
import { launch, open, checker } from './lib/boot.mjs';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const { check, done } = checker({ info: 'always' });
const HERE = path.dirname(fileURLToPath(import.meta.url));
const SHOTS = process.env.SHOTS !== '0' ? path.join(HERE, '../captures/talkcut613') : null;
const PART = process.env.PART || 'both';
const fixture = (name) => JSON.parse(fs.readFileSync(path.join(HERE, 'fixtures/campaign', name + '.save.json'), 'utf8')).origins.flatMap((o) => o.localStorage).find((kv) => kv.name === 'lba3_save_v1').value;
// (chapter 10's flags, read from tests/exp-survey.mjs as feedback-guard reads them)
const BASE = (() => { const src = fs.readFileSync(path.join(HERE, 'exp-survey.mjs'), 'utf8'); const a = src.indexOf('const BASE = {'), b = src.indexOf('\nconst helpers'); return new Function(src.slice(a, b) + '\nreturn BASE;')(); })();
// (Twinsen's turns before the talk: 8 ways; the chase camera behind him is where the talk shot starts from)
const STARTS = [0, 1, 2, 3, 4, 5, 6, 7].map((k) => (k / 8) * Math.PI * 2);

async function run(q, tag, picAt = {}) {
  const { browser, page } = await launch({ width: 960, height: 540 });
  const ev = (f, a) => page.evaluate(f, a);
  await page.context().addInitScript(() => { window.LBA_EN_ONLY = true; });
  await open(page, '?nocine' + q);
  await ev(async () => { const M = await import('/src/game/props613.js'); await Promise.all([130, 131, 132, 133, 134, 135].map(M.load613)); });
  const cont = async (save) => {
    if (save) await ev((v) => localStorage.setItem('lba3_save_v1', v), save);
    return ev(async () => {
      const G = game; G.testFreeze = false; G.startContinue(); const t0 = performance.now();
      while ((G._loadingAreas || G.state !== 'play' || G.trans) && performance.now() - t0 < 400000) { await new Promise((r) => setTimeout(r, 200)); if (G.state === 'dialog' && !G._loadingAreas && !G.trans) G.input.taps.add('KeyE'); }
      G.testFreeze = true; G.step(0.2); P.settle(); G.step(0.3); P.settle();
      return { key: G.flags.chapterKey, state: G.state };
    });
  };
  // the talks: Twinsen in front of `id` (held at `pin` if given), turned `a` for 2 s first, then the guard's talk
  const talks = (id, pin, seen, starts = STARTS, keep = false, real = false) => ev(async ({ id, pin, seen, STARTS, keep, real }) => {
    const THREE = await import('three'), V = THREE.Vector3;
    const G = game, h = G.hero, cam = G.camera, R = G.camRig;
    G.__tcSU ??= G.story.update; G.story.update = real ? G.__tcSU : () => {}; const dc0 = G.doorCool; G.doorCool = 1e9;
    const n = G.npcs.find((x) => x.def?.id === id);
    if (!n) return { err: 'no ' + id };
    if (pin) { n.pos.x = pin[0]; n.pos.z = pin[1]; n.pos.y = G.physics.groundAt(n.pos.x, n.pos.z, n.pos.y + 1); n.walkFrozen = true; }
    const chars = new Set(); for (const a of [h, ...G.npcs]) if (a?.rig?.root) chars.add(a.rig.root);
    const isChar = (o) => { for (let q = o; q; q = q.parent) if (chars.has(q)) return true; return false; };
    const vis = (o) => { for (let q = o; q; q = q.parent) if (!q.visible) return false; return true; };
    const meshes = []; G.scene.traverse((o) => { if ((o.isMesh || o.isInstancedMesh || o.isBatchedMesh) && !isChar(o) && !o.isSprite) { const m = Array.isArray(o.material) ? o.material[0] : o.material; if (m && !m.transparent && m.opacity !== 0 && m.colorWrite !== false && vis(o)) meshes.push(o); } });
    const ray = new THREE.Raycaster();
    // (the guard's spot: 1.4 m in front, their facing first, then round)
    let spot = null; const a0 = n.def?.angle ?? n.angle ?? 0;
    for (let k = 0; k < 12 && !spot; k++) { const a = a0 + (k % 2 ? 1 : -1) * Math.ceil(k / 2) * (Math.PI / 6), x = n.pos.x + Math.sin(a) * 1.4, z = n.pos.z + Math.cos(a) * 1.4; const g = G.physics.groundAt(x, z, n.pos.y + 1); if (!Number.isFinite(g) || Math.abs(g - n.pos.y) > 0.6 || G.physics.blockedAt(x, z, g + 0.3, 0.3)) continue; spot = { x, y: g, z }; }
    if (!spot) return { err: 'no spot by ' + id };
    const face = Math.atan2(n.pos.x - spot.x, n.pos.z - spot.z), out = [];
    for (let si = 0; si < STARTS.length; si++) {
      h.pos.set(spot.x, spot.y, spot.z); h.onGround = true; h.vy = 0;
      // (seen: a player walking up sees them — drawn in view, posed at full rate: a worker's hands on the work)
      if (seen) { h.angle = face; for (let i = 0; i < 4; i++) G.frame(1 / 30, true); }
      h.angle = face + STARTS[si]; for (let i = 0; i < 60; i++) G.step(1 / 30);
      h.angle = face; G.step(0.05);
      const eng = !real && !!n.engage && !n.engaged; if (eng) n.engage();
      const tk0 = G.talkers, sp0 = G.speaker;
      // (real: the game's own talk — E pressed facing them; their line read, they stop work, stand and turn to him)
      if (real) G.input.taps.add('KeyE'); else { G.talkers = new Set([n]); G.speaker = n; G.setState('dialog'); }
      let checked = false;
      for (let i = 0; i < 45; i++) { G.step(1 / 30); if (R.tk?.checked) checked = true; }
      if (real && (G.state !== 'dialog' || !G.talkers?.has?.(n))) { out.push({ start: si, err: 'no talk: ' + G.state }); P.settle(); continue; }
      cam.updateMatrixWorld();
      const hd = n.rig.j.head.getWorldPosition(new V()), s = n.rig.root.scale.y || 1;
      const right = new V().subVectors(cam.position, hd).setY(0).normalize().cross(new V(0, 1, 0));
      const pts = [[0, 0.05], [0.09, 0.05], [-0.09, 0.05], [0, 0.17], [0, -0.07]].map(([r, u]) => hd.clone().addScaledVector(right, r * s).add(new V(0, u * s, 0)));
      const c = hd.clone().project(cam), inFrame = Math.abs(c.x) <= 0.98 && Math.abs(c.y) <= 0.98 && c.z <= 1;
      let cut = 0, by = '';
      for (const p of pts) { const d = p.clone().sub(cam.position), L = d.length(); ray.set(cam.position, d.normalize()); ray.near = Math.max(0.12, cam.near); ray.far = L - 0.12 * s; const x = ray.intersectObjects(meshes, false)[0]; if (x) { cut++; by ||= (x.object.name || x.object.parent?.name || x.object.type) + '@' + x.distance.toFixed(1); } }
      const S = R.tk || {};
      const fi = R.faceOf?.(n.pos), B = R.batches?.() || [];
      out.push({ start: si, cut, by, inFrame, fav: !!S.fav, checked, seen: fi && S.shot ? R._batchOver(S.shot.pos.clone(), fi, B) : null, cam: cam.position.toArray().map((v) => +v.toFixed(2)), head: hd.toArray().map((v) => +v.toFixed(2)) });
      if (keep) { window.__held = { tk0, sp0, eng, n, dc0 }; return { out }; }   // (left in the shot for its picture)
      if (real) P.settle(); else { G.setState('play'); G.talkers = tk0; G.speaker = sp0; if (eng) n.release(); G.step(0.05); }
    }
    G.story.update = () => {};
    G.doorCool = dc0;
    return { spot: [+spot.x.toFixed(2), +spot.z.toFixed(2)], out };
  }, { id, pin, seen, STARTS: starts, keep, real });
  // (a picture of one start's talk shot, as drawn: that start talked again and left in the shot)
  const picture = async (id, pin, seen, a, name) => {
    if (!SHOTS) return;
    const r = await talks(id, pin, seen, [a], true);
    await ev(() => { game.frame(1 / 60, true); game.frame(1 / 60, true); });
    fs.mkdirSync(SHOTS, { recursive: true });
    await page.screenshot({ path: path.join(SHOTS, name + '.png') });
    await ev(() => { const G = game, H = window.__held; window.__held = null; if (!H) return; G.setState('play'); G.talkers = H.tk0; G.speaker = H.sp0; if (H.eng) H.n.release(); G.doorCool = H.dc0; G.step(0.05); });
    return r.out?.[0];
  };
  const res = {}, pic = {};
  // A: chapter 4, Lumi ('weaver') at her loom
  res.A = { load: await cont(fixture('base-06')) };
  Object.assign(res.A, await talks('weaver', null, true));
  const at = (k) => (picAt[k] ?? (process.env['PIC_' + k] != null ? +process.env['PIC_' + k] : Math.max(0, res[k].out?.findIndex((o) => o.cut >= 3) ?? 0)));
  if (res.A.out) pic.A = { ...(await picture('weaver', null, true, STARTS[at('A')], 'weaver-' + tag)), start: at('A') };
  // A2: the same starts through the game's own talk (E): she straightens and turns to him once it opens
  res.A2 = await talks('weaver', null, true, STARTS, false, true);
  // B: chapter 10, staged from chapter 9's save as feedback-guard stages it; Brix held where the guard found him
  res.B = { load9: await cont(fixture('base-12')) };
  await ev(async ({ flags }) => {
    const G = game; P.settle(); G.scene323?.reset();
    const i = G.story.chapters.findIndex((x) => x.key === 'throttle');
    for (const k of Object.keys(G.flags)) delete G.flags[k];
    Object.assign(G.flags, flags, { exp: 1, chapter: i, chapterKey: 'throttle' });
    G.hero.hasBall = true; G.hero.hasSword = true; G.story.applyFlags();
    if (G.room) G.exitRoom({ x: -36, z: -10, a: 0 }, true, true);
    G.step(0.5); P.settle(); G.save(false);
  }, { flags: BASE });
  res.B.load = await cont(null);
  Object.assign(res.B, await talks('brix', [-33.3, 1.3], false));
  if (res.B.out) pic.B = { ...(await picture('brix', [-33.3, 1.3], false, STARTS[at('B')], 'brix-' + tag)), start: at('B') };
  res.pic = pic;
  return { res, browser };
}

const summary = (r) => r?.out ? r.out.map((o) => o.err ? `${o.start}:${o.err}` : `${o.start}:${o.cut}${o.inFrame ? '' : '!out'}${o.fav ? 'f' : 't'}${o.checked ? 'c' : ''}`).join(' ') : r?.err;
const hidden = (r) => (r.out || []).filter((o) => o.err || o.cut >= 3 || !o.inFrame);
const brief = (res) => JSON.stringify({ A: { load: res.A.load, spot: res.A.spot, out: res.A.out }, A2: res.A2, B: { load: res.B.load, spot: res.B.spot, out: res.B.out }, pic: res.pic });
let oldAt = {};
// (old first: its pictures are of a start it hides, and the fix's pictures are of the same start)
if (PART === 'old' || PART === 'both') {
  const { res, browser } = await run('&talkcut613=old', 'old');
  console.log('OLD ' + brief(res));
  check('?talkcut613=old: Lumi hidden in at least one talk start (the check sees what it fixes)', hidden(res.A).length > 0, { starts: summary(res.A), hidden: hidden(res.A).slice(0, 2) });
  console.log('MEASURE ?talkcut613=old Lumi through the game\'s own talk: ' + summary(res.A2));
  console.log('MEASURE ?talkcut613=old Brix at brix_warm (not judged: his head is inside the shop window\'s awning): ' + summary(res.B) + ' · the batch rays see the awning from the shot: ' + (res.B.out || []).map((o) => o.seen).join(','));
  oldAt = { A: res.pic.A?.start, B: res.pic.B?.start };
  await browser.close();
}
if (PART === 'new' || PART === 'both') {
  const { res, browser } = await run('', 'new', oldAt);
  console.log('NEW ' + brief(res));
  check('A. chapter 4, Lumi at her loom (posed as seen): no talk start leaves her face hidden or out of the frame', res.A.out?.length === STARTS.length && !hidden(res.A).length, { starts: summary(res.A), hidden: hidden(res.A).slice(0, 4) });
  check('A2. Lumi through the game\'s own talk (E): no talk start leaves her face hidden or out of the frame', res.A2.out?.length === STARTS.length && !hidden(res.A2).length, { starts: summary(res.A2), hidden: hidden(res.A2).slice(0, 4) });
  console.log('MEASURE Brix at brix_warm (not judged: his head is inside the shop window\'s awning, a stop to move, not a shot): ' + summary(res.B) + ' · the batch rays see the awning from the shot: ' + (res.B.out || []).map((o) => o.seen).join(','));
  check('the picture\'s start: Lumi\'s face clear in the fix\'s', !SHOTS || (res.pic.A && res.pic.A.cut < 3 && res.pic.A.inFrame), res.pic.A);
  await browser.close();
}
done();
