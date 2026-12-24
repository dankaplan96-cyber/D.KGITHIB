// BAKERWAY-2412 (row 493; feedback-guard TALKVIEW ch17, some runs: the baker's face behind his stall's corner post):
// Principal Island's baker no longer goes round his stall's end close by its posts (principal68s7.js; ?bakerway=old).
//   A  his round is the counter, the barrel at the stall's south end, a step out past the end, the barrel again
//   B  the round walked once: every stop reached, no way planned twice, no nearer a post of the stall than half a metre from
//      it, nobody who stands moved by him
//   C  talks at the counter, at the barrel, at the end and halfway between them, Twinsen on eight sides of him, the view
//      from either side of the two: his face never behind a merged mesh (camera.js _batchOver: 2 of its 4 lines cut; the
//      canvases fade by themselves in a talk and do not count)
// Automated runtime only. SERVE=1 serves this checkout.
import fs from 'node:fs';
import { launch, open, checker } from './lib/boot.mjs';
const { check, done } = checker({ info: 'always' });
const kv = JSON.parse(fs.readFileSync(new URL('./fixtures/campaign/staged-c17-done.save.json', import.meta.url), 'utf8')).origins.flatMap((o) => o.localStorage).filter((k) => /^lba3_save_v1$|^sunshard_settings_v1$/.test(k.name));

const { browser, page } = await launch({ width: 960, height: 540 });
const ev = (f, a) => page.evaluate(f, a);
page.setDefaultTimeout(600000);
await open(page, '?nocine');
await ev((kv) => { for (const { name, value } of kv) localStorage.setItem(name, value); }, kv);
await ev(async () => {
  const G = game, t0 = performance.now(); G.testFreeze = false; G.startContinue();
  while ((G._loadingAreas || G.state !== 'play' || G.trans) && performance.now() - t0 < 400000) { await new Promise((r) => setTimeout(r, 150)); if (G.state === 'dialog' && !G._loadingAreas && !G.trans) G.input.taps.add('KeyE'); }
  G.testFreeze = true; P.settle();
});
await page.waitForFunction(() => game.scene.getObjectByName('p68kits') && game.regions.built('p68')?.p68s7 && game.npcs.some((n) => n.def.id === 'p68_baker' && n.stops?.length));

const r = await ev(() => {
  const G = game, h = G.hero, C = G.camRig, n = G.npcs.find((x) => x.def.id === 'p68_baker'), R = G.regions.built('p68'), at = (x, z) => [R.center.x + x, R.center.z + z];
  const [sx, sz] = R.p68s7.spots.mk_bread_keep, [cx, cz] = at(sx - 0.85, sz), posts = [];   // (the stall's middle: he stands 0.85 m behind it, its front to the west)
  for (const x of [-0.42, 0.55]) for (const z of [-1.45, 1.45]) posts.push([cx + x, cz + z]);
  G.story.update = () => {}; G.doorCool = 1e9;
  const stand = (x, z, a) => { h.pos.set(x, G.physics.groundAt(x, z, 6), z); h.angle = a; h.onGround = true; h.vy = 0; };
  const out = { stops: n.stops.map((s) => s.id), reached: [], log: [], post: 9, pushed: [], talks: [], secs: 0 };
  // ---- the round, Twinsen looking on from the street, each stop's time cut short
  stand(cx - 8, cz - 2, Math.PI / 2); G.step(0.1);
  const rest = G.npcs.filter((o) => o !== n && o.pos && o.present !== false), was = new Map(rest.map((o) => [o, [o.pos.x, o.pos.z]])), first = n.ri; let last = -1, left = false;
  n.log.length = 0;
  while (out.secs < 240 && !(left && n.ri === first && n.st === 'dwell')) {
    if (n.st === 'dwell') { if (n.ri !== last) { last = n.ri; out.reached.push(n.stop.id); } if (n.tmr > 1) n.tmr = 1; } else left = true;
    G.step(1 / 30); out.secs += 1 / 30;
    for (const p of posts) out.post = Math.min(out.post, Math.hypot(n.pos.x - p[0], n.pos.z - p[1]));
    for (const o of rest) { const q = was.get(o); if (o.st !== 'walk' && Math.hypot(o.pos.x - n.pos.x, o.pos.z - n.pos.z) < 1.4 && Math.hypot(o.pos.x - q[0], o.pos.z - q[1]) > 0.004) out.pushed.push(o.def.id); q[0] = o.pos.x; q[1] = o.pos.z; }
    for (const l of n.log) if (!out.log.includes(l)) out.log.push(l);
  }
  // ---- the talks
  const [a, b, e] = n.stops, spots = [['the counter', a], ['to the barrel', { x: (a.x + b.x) / 2, z: (a.z + b.z) / 2 }], ['the barrel', b], ['to the end', { x: (b.x + e.x) / 2, z: (b.z + e.z) / 2 }], ['the end', e]];
  const own = C._favPose, eng = !!n.engage && !n.engaged; n.walkFrozen = true; if (eng) n.engage();
  for (const [name, s] of spots) for (let k = 0; k < 8; k++) for (const side of [1, -1]) {
    const w = (k * Math.PI) / 4 + 0.1, y = G.physics.groundAt(s.x, s.z, 6), x = s.x + Math.sin(w) * 1.4, z = s.z + Math.cos(w) * 1.4, g = G.physics.groundAt(x, z, y + 1);
    if (!Number.isFinite(g) || Math.abs(g - y) > 0.6 || G.physics.blockedAt(x, z, g + 0.3, 0.3)) continue;
    const put = () => { n.pos.x = s.x; n.pos.z = s.z; n.pos.y = y; n.angle = w; stand(x, z, w + Math.PI); };
    put(); G.setState('play'); if (C.tk) Object.assign(C.tk, { k: 0, n: 0, shot: null, keep: null, init: false, fav: null, base: null, hb: null }); G.step(0.05); put();
    C._favPose = function (...q) { q[3] = side; return own.apply(this, q); };
    G.talkers = new Set([n]); G.speaker = n; G.setState('dialog'); let hid = 0, frames = 0;
    for (let i = 0; i < 60; i++) { G.step(1 / 30); const f = C.faceOf(n.pos); if (!f || !C.tk?.shot || (C.tk.k ?? 0) < 1) continue; frames++; G.camera.updateMatrixWorld(); if (C._batchOver(G.camera.position, f, C._nearBatches(C._bl(), f).filter((o) => !/Awning/.test(o.name)))) hid++; }
    delete C._favPose; out.talks.push({ name, k, side, frames, hid });
  }
  G.setState('play'); if (eng) n.release();
  return out;
});
await browser.close();
console.log('INFO round', r.secs.toFixed(0) + ' s', 'nearest post', r.post.toFixed(2) + ' m,', r.log.join(' · '));
check('A his stops: the counter, the barrel, the end, the barrel', r.stops.join() === 'bk_stall,bk_stock,bk_end,bk_stock2', r.stops.join());
check('B walked once round: every stop reached', r.stops.every((s) => r.reached.includes(s)), r.reached.join());
check('B no way planned again, none given up', !r.log.some((l) => /stuck|no route|gave|put on its way/.test(l)));
check('B no nearer a post than half a metre', r.post >= 0.5, r.post.toFixed(2));
check('B nobody who stands moved by him', !r.pushed.length, [...new Set(r.pushed)].join());
const by = (f) => r.talks.filter(f), bad = by((t) => t.hid);
check('C talks held at each of the five places', new Set(by((t) => t.frames > 20).map((t) => t.name)).size === 5, `${r.talks.length} talks`);
check('C his face never behind the stall', !bad.length, bad.map((t) => `${t.name} ${t.k}${t.side > 0 ? '+' : '-'} ${t.hid}/${t.frames}`).join(' · '));
done();
