// MERGEDROP-2312 (registry row 470, src/engine/mergedrop2312.js; docs/lba-maturity/MERGEDROP-2312.md): the merged copies of an
// area's pieces let go of their arrays once the card has them. ?mergedrop=old: as before.
//   SERVE=1 node tests/mergedrop2312.mjs [parts]     (part 0 needs no browser; Q=low,medium,high picks the presets of parts 2 and 5; low,low,low: three times)
//   0  the talk camera reads a merged copy's positions and index and nothing else of it
//   1  four places, Low: what the copies hold in the page's memory, and the page's arrays in all, new and old
//   2  a preset, two places: the same moment drawn with the copies let go, kept, let go again: the same picture, draws and
//      triangles; the same again with a piece hidden (its batch made anew from its pieces) and with it back
//   3  rays from the eye through the merged walls: the same hits; the talk camera's own question: the same answers
//   4  the four places, a talk in each and the camera turned, with a watch on every array let go: nobody reads one
//   5  the four places for the first time, a preset at a time, new and old: the frames of the first 2.5 s in view, and of the black
// (a lost graphics context: tests/context-lost.mjs, the game's own reload)
import fs from 'node:fs';
import { launch, open, checker, done } from './lib/boot.mjs';
const { check } = checker({ info: 'always' }), only = process.argv.slice(2).filter((a) => /^\d$/.test(a)), on = (n) => !only.length || only.includes(String(n));
const save = (n) => JSON.parse(fs.readFileSync(new URL(`./fixtures/campaign/${n}.save.json`, import.meta.url), 'utf8')).origins.flatMap((o) => o.localStorage).find((k) => k.name === 'lba3_save_v1').value;

if (on(0)) {
  const s = fs.readFileSync(new URL('../src/engine/camera.js', import.meta.url), 'utf8'), a = s.indexOf('function trGrid('), b = s.indexOf('\n}', s.indexOf('function segHit512(')), body = s.slice(a, b);
  const reads = [...new Set([...body.matchAll(/attributes\.(\w+)/g)].map((m) => m[1]))];
  check('0 the talk camera reads the positions and the index of a merged copy only', a > 0 && b > a && reads.join() === 'position' && /g\.index\?\.array/.test(body), reads);
}

const PLACES = ['house', 'citadel', 'desert', 'zeelich'];
async function game(q, quality) {
  const { browser, page, context } = await launch({ width: 1280, height: 720 });
  await context.addInitScript(([v, quality]) => { try {
    if (!localStorage.getItem('lba3_save_v1')) localStorage.setItem('lba3_save_v1', v);
    if (!localStorage.getItem('sunshard_settings_v1')) localStorage.setItem('sunshard_settings_v1', JSON.stringify({ quality, qualityAuto: false, qualityChosenByHand: true, qPicked: true, qv: 5, res: 'auto', fps: 'auto' }));
  } catch { /* */ } }, [save('base-07-dig'), quality]);
  await open(page, '?nocine' + q, { freeze: false });
  await page.click('[data-act="continue"]');
  await page.waitForFunction(() => game.state !== 'title' && !game.trans && !game.gfxHold && document.querySelector('#loading').classList.contains('hidden'), null, { timeout: 300000 });
  await page.evaluate(async () => {
    const G = game, wait = (ms) => new Promise((r) => setTimeout(r, ms));
    window.THREE = await import('three'); window.MD = (await import('./src/engine/mergedrop2312.js')).MERGEDROP; window.BATCH = (await import('./src/engine/drawbatch.js'));
    window.waitMs = wait;
    window.go = async (id) => {
      G.testFreeze = false; G.hero.maxHp = G.hero.hp = 999; if (G.state !== 'play') G.setState('play');
      if ((G.room?.id || 'citadel') !== id) { if (id === 'citadel') G.startTransition(() => G.exitRoom({ x: -42, z: 2, a: 0 }, true)); else G.startTransition(() => G.enterRoom(id, null, true), [id]); }
      const t = performance.now(); await wait(300);
      while ((G.trans || (G.room?.id || 'citadel') !== id || G.gfxHold) && performance.now() - t < 120000) await wait(100);
      await wait(2500); return G.room?.id || 'citadel';
    };
    window.copies = () => { const L = []; G.scene.traverse((o) => { if (o.isMesh && (o.userData.drawBatch || o.userData.shadowProxy) && o.name !== 'blendSight') L.push(o); }); return L; };
    window.root = () => G.room?.group || G.world.root;
    const RD = G.renderer.renderer, gl = RD.getContext(), RBD = RD.renderBufferDirect;
    // one drawing of the moment that stands: its pixels, its draws and triangles
    window.shot = () => {
      const W = gl.drawingBufferWidth, H = gl.drawingBufferHeight, n = { draws: 0, tris: 0, of: {} };
      RD.renderBufferDirect = function (c, s, g, m, o, gr) { if (o.userData.drawBatch || o.userData.shadowProxy) n.of[o.name] = (n.of[o.name] || 0) + 1; n.draws++; n.tris += (g.index ? g.index.count : g.attributes.position?.count || 0) / 3; return RBD.call(this, c, s, g, m, o, gr); };
      try { G.renderer.render(); } finally { RD.renderBufferDirect = RBD; }
      const b = new Uint8Array(W * H * 4); gl.readPixels(0, 0, W, H, gl.RGBA, gl.UNSIGNED_BYTE, b); return { b, ...n };
    };
    // the area's copies made anew, let go of (on) or kept, and drawn until nothing is new
    window.remake = (on) => {
      MD.on = on; const r = root(), SC = G.shadowCull, DB = G.drawBatch;
      SC.areas.get(r)?.restore(); SC.areas.delete(r); SC.area = null; DB.areas.get(r)?.restore(); DB.areas.delete(r); G.shadowCache?.drop?.();
      SC.prepare(r); DB.prepare(r); G.renderer.renderer.shadowMap.needsUpdate = true; return more();
    };
    window.more = () => { let s; G.shadowCull.update(root(), G.camera, G.hero.pos); for (let i = 0; i < 4; i++) s = shot(); return s; };
    window.lit = (X) => { let n = 0; for (let i = 0; i < X.b.length; i += 4) if (X.b[i] + X.b[i + 1] + X.b[i + 2] > 60) n++; return +(n / (X.b.length / 4)).toFixed(2); };   // (the share of the picture that is not black)
    window.differ = (X, Y) => { let n = 0, most = 0; for (let i = 0; i < X.b.length; i++) { const d = Math.abs(X.b[i] - Y.b[i]); if (d > 2) n++; if (d > most) most = d; } return { px: n, most, draws: [X.draws, Y.draws], tris: [Math.round(X.tris), Math.round(Y.tris)] }; };
  });
  const c = await context.newCDPSession(page); await c.send('HeapProfiler.enable');
  const arrays = async () => { for (let i = 0; i < 3; i++) { await c.send('HeapProfiler.collectGarbage'); await page.waitForTimeout(300); } return Math.round((await c.send('Runtime.getHeapUsage')).backingStorageSize / 1048576); };
  return { browser, page, arrays, go: (id) => page.evaluate((id) => go(id), id) };
}

if (on(1)) {
  const R = {};
  for (const [n, q] of [['new', ''], ['old', '&mergedrop=old']]) {
    const G = await game(q, 'low'), at = []; for (const id of PLACES) at.push(await G.go(id));
    R[n] = await G.page.evaluate(() => { let held = 0, all = 0, left = 0; const L = copies(); for (const o of L) { const g = o.geometry; let kept = false; for (const a of [...Object.values(g.attributes), g.index].filter(Boolean)) { held += a.array.byteLength; all += a.count * a.itemSize * a.array.BYTES_PER_ELEMENT; if ((o.userData.shadowProxy || a !== g.index && a !== g.attributes.position) && a.array.length) kept = true; } if (kept) left++; } return { copies: L.length, MB: Math.round(all / 1048576), held: Math.round(held / 1048576), notSentYet: left, letGo: MD.n }; });
    R[n].arrays = await G.arrays(); R[n].at = at.join(); await G.browser.close();
  }
  const N = R.new, O = R.old, gain = O.held - N.held;
  check('1 the copies hold less than a third of what they held, and the page\'s arrays are that much less', N.at === PLACES.join() && O.at === N.at && O.held === O.MB && N.held < O.held / 3 && O.arrays - N.arrays > gain * 0.8, R);
}

if (on(2)) for (const quality of (process.env.Q || 'low,medium,high').split(',')) {
  const G = await game('', quality), out = {};
  for (const id of ['desert', 'citadel']) {
    await G.go(id);
    out[id] = await G.page.evaluate(async () => {
      const G = game; G.testFreeze = true; await waitMs(200);
      G.shadowCache.enabled = false;   // (the shadow pass drawn whole every time: its cache draws its parts over several frames, so two drawings of one moment had 261 and 267 draws)
      const a = remake(true), n = MD.n, b = remake(false), nb = MD.n, a2 = remake(true);
      // (a batched piece near him, hidden: its batch is made anew without it; and back, behind a scene change's black)
      const A = G.drawBatch.areas.get(root()), at = new THREE.Vector3(), near = A.members.filter((M) => !M.out).map((M) => [M, at.setFromMatrixPosition(M.o.matrixWorld).distanceTo(G.hero.pos)]).sort((x, y) => x[1] - y[1])[0][0].o;
      const hide = (on) => { const s = []; MD.on = on; near.visible = false; s.push(more()); near.visible = true; G.drawBatch.readmit(root()); s.push(more()); return s; };
      const h1 = hide(true), kept = remake(false) && hide(false); remake(true);
      const r = { let_go: n > 0 && nb === n, lit: lit(a), copiesDrawn: a.of, same: differ(a, b), noise: differ(a, a2), hidden: differ(h1[0], kept[0]), hiddenChanged: differ(a, h1[0]).draws, back: differ(h1[1], kept[1]) };
      G.shadowCache.enabled = true; G.testFreeze = false; return r;
    });
  }
  await G.browser.close();
  const ok = (d, n) => d.px <= n.px && d.draws[0] === d.draws[1] && d.tris[0] === d.tris[1];
  check(`2 ${quality}: the same picture, draws and triangles, whole and with a piece out and back`, Object.values(out).every((r) => r.let_go && r.lit > 0.2 && r.copiesDrawn.drawBatch > 5 && r.copiesDrawn.shadowBatch > 0 && ok(r.same, r.noise) && ok(r.hidden, r.noise) && ok(r.back, r.noise)), out);
}

if (on(3)) {
  const G = await game('', 'medium'), out = {};
  for (const id of ['desert', 'citadel']) {
    await G.go(id);
    out[id] = await G.page.evaluate(async () => {
      const G = game; G.testFreeze = true; await waitMs(200);
      const rays = () => {
        const rc = new THREE.Raycaster(), L = [], eye = G.hero.pos.clone(), C = G.camRig, o = []; eye.y += 1.5; let batch = 0, talk = '';
        G.scene.updateMatrixWorld(true);
        for (let i = 0; i < 48; i++) { const a = (i / 48) * 2 * Math.PI, d = new THREE.Vector3(Math.sin(a), 0.05, Math.cos(a)); rc.set(eye, d); rc.far = 60; o.length = 0; for (const m of copies()) if (!m.userData.shadowProxy && m.visible) m.raycast(rc, o); o.sort((x, y) => x.distance - y.distance); if (o.length) batch++; L.push(o.length ? +o[0].distance.toFixed(3) : 0, o.length); }
        // (the talk camera's: is a face at his height behind a merged copy, from 48 spots round him)
        const B = C._nearBatches(C.batches(), G.hero.pos), f = { x: eye.x, y: eye.y, z: eye.z, s: 1 };
        for (const r of [4, 9, 16, 25]) for (let i = 0; i < 12; i++) { const a = (i / 12) * 2 * Math.PI; talk += C._batchOver(new THREE.Vector3(eye.x + Math.sin(a) * r, eye.y + 0.6, eye.z + Math.cos(a) * r), f, B) ? 1 : 0; }
        return { L: L.join(), batch, talk, near: B.length };
      };
      remake(true); const a = rays(); remake(false); const b = rays(); remake(true); G.testFreeze = false;
      return { same: a.L === b.L && a.talk === b.talk && a.near === b.near, hits: a.batch, talk: a.talk, near: a.near };
    });
  }
  await G.browser.close();
  check('3 the same hits through the merged walls, and the same answers for the talk camera', Object.values(out).every((r) => r.same && r.hits > 5 && r.talk.includes('1') && r.talk.includes('0')), out);
}

if (on(4)) {
  const G = await game('', 'medium');
  await G.page.evaluate(() => { const S = (window.SPY = {}); MD.spy = (name) => { const s = new Error().stack.split('\n').slice(2, 7).map((l) => l.replace(/^\s*at /, '').replace(/https?:\/\/[^/]+\//, '')).join(' < '); S[s] = (S[s] || 0) + 1; }; MD.watched0 = MD.n; });
  const at = [];
  for (const id of [...PLACES, 'citadel']) {
    at.push(await G.go(id));
    // (a talk with whoever stands nearest, and a few turns of the camera)
    await G.page.evaluate(async () => { const G = game, n = G.npcs.filter((n) => n.present && n.pos).sort((a, b) => a.pos.distanceTo(G.hero.pos) - b.pos.distanceTo(G.hero.pos))[0]; if (n) { G.hero.pos.set(n.pos.x + 1.4, n.pos.y, n.pos.z + 0.6); G.input.taps.add('KeyE'); await waitMs(3000); for (let i = 0; i < 12 && G.state !== 'play'; i++) { G.input.taps.add('KeyE'); await waitMs(400); } } for (let i = 0; i < 8; i++) { G.camRig.yaw += 0.8; await waitMs(250); } });
  }
  // (the watch itself: one array read on purpose must be seen)
  const r = await G.page.evaluate(() => { const readers = { ...SPY }, a = copies().filter((o) => o.userData.drawBatch).map((o) => o.geometry.attributes.normal).find((a) => a && Object.getOwnPropertyDescriptor(a, 'array').get); const n = Object.keys(SPY).length; a?.getX(0); return { watched: MD.n - MD.watched0, readers, found: !!a, works: Object.keys(SPY).length > n }; }); await G.browser.close();
  // (the warm-up's stand-ins take an array's type from it: warmup.js `like`)
  const others = Object.keys(r.readers).filter((s) => !/warmup\.js/.test(s));
  check('4 nobody reads an array that was let go', r.works && r.watched > 100 && at.join() === [...PLACES, 'citadel'].join() && !others.length, { watched: r.watched, theWatchWorks: r.works, found: r.found, at: at.join(), readers: r.readers });
}

if (on(5)) {
  const D = [], out = {}; let k = 0;
  for (const quality of (process.env.Q || 'low,medium,high').split(',')) {
    const R = (out[quality + ' ' + (k + 1)] = {}), pair = [['new', ''], ['old', '&mergedrop=old']]; if (k++ % 2) pair.reverse();
    for (const [n, q] of pair) {
      const G = await game(q, quality);
      R[n] = await G.page.evaluate(async (places) => {
        const G = game, out = {}; let last = performance.now(), F = [];
        const tick = () => { const t = performance.now(); F.push([t - last, !!G.trans]); last = t; requestAnimationFrame(tick); }; requestAnimationFrame(tick);
        for (const id of places) {
          if ((G.room?.id || 'citadel') === id) await go(id === 'house' ? 'citadel' : 'house');
          F = []; await go(id); await waitMs(2500); const s = F, v = s.filter((x) => !x[1]).map((x) => x[0]), b = s.filter((x) => x[1]).map((x) => x[0]);
          out[id] = { view: Math.round(Math.max(...v)), over25: v.filter((x) => x > 25).length, black: Math.round(Math.max(0, ...b)) };
        }
        return out;
      }, ['zeelich', 'desert', 'citadel', 'house']);
      await G.browser.close();
    }
    for (const id in R.new) D.push(R.new[id].view - R.old[id].view);
  }
  D.sort((a, b) => a - b);
  const all = (n, f) => Object.values(out).flatMap((R) => Object.values(R[n]).map(f)).sort((a, b) => a - b), sum = (n) => { const v = all(n, (x) => x.view), b = all(n, (x) => x.black), o = all(n, (x) => x.over25); return { arrivals: v.length, middle: v[v.length >> 1], worst: v[v.length - 1], over25: o.reduce((p, x) => p + x, 0), blackMiddle: b[b.length >> 1], blackWorst: b[b.length - 1] }; };
  console.log('the longest frame in view, ms: new', JSON.stringify(sum('new')), '| old', JSON.stringify(sum('old')));
  check('5 the longest frame in view after a scene change: no longer than before (the middle of the differences, 5 ms)', D[D.length >> 1] <= 5, { differences: D, ...out });
}
process.exit(done() ? 1 : 0);
