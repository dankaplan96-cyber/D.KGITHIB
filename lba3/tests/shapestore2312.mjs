// SHAPESTORE-2312 (registry row 488, src/engine/shapestore2312.js; docs/lba-maturity/SHAPESTORE-2312.md): the kits' rounded boxes
// and other shapes made by size are let go once their area is built. ?shapestore=old: as before.
//   SERVE=1 node tests/shapestore2312.mjs [parts]     (Q=low,medium,high picks the presets of part 2)
//   1  nine areas and two of them again, Low: the page's arrays, new and old; what was let go, kept, made again
//   2  a preset, five places: every mesh's numbers, the picture, the draws and the triangles, new against old, old against old
//   3  the same journey with every shape's numbers noted as it is made: none let go had changed since, each made again is the same
import fs from 'node:fs';
import { launch, open, checker, done } from './lib/boot.mjs';
const { check } = checker({ info: 'always' }), only = process.argv.slice(2).filter((a) => /^\d$/.test(a)), on = (n) => !only.length || only.includes(String(n));
const save = (n) => JSON.parse(fs.readFileSync(new URL(`./fixtures/campaign/${n}.save.json`, import.meta.url), 'utf8')).origins.flatMap((o) => o.localStorage).find((k) => k.name === 'lba3_save_v1').value;
const JOURNEY = ['house', 'office', 'zeelich', 'tavern', 'nbrhouse', 'desert', 'pharmacy', 'workshop', 'house', 'desert', 'citadel'];

async function game(q, quality, init) {
  const { browser, page, context } = await launch({ width: 1280, height: 720 });
  await context.addInitScript(([v, quality]) => { try {
    if (!localStorage.getItem('lba3_save_v1')) localStorage.setItem('lba3_save_v1', v);
    if (!localStorage.getItem('sunshard_settings_v1')) localStorage.setItem('sunshard_settings_v1', JSON.stringify({ quality, qualityAuto: false, qualityChosenByHand: true, qPicked: true, qv: 5, res: 'auto', fps: 'auto' }));
  } catch { /* */ } }, [save('base-07-dig'), quality]);
  if (init) await context.addInitScript(init);
  await open(page, '?nocine' + q, { freeze: false });
  await page.click('[data-act="continue"]');
  await page.waitForFunction(() => game.state !== 'title' && !game.trans && !game.gfxHold && document.querySelector('#loading').classList.contains('hidden'), null, { timeout: 300000 });
  await page.evaluate(async () => {
    const G = game, wait = (ms) => new Promise((r) => setTimeout(r, ms));
    window.SS = (await import('./src/engine/shapestore2312.js')).SHAPESTORE; window.waitMs = wait;
    window.go = async (id) => {
      G.testFreeze = false; G.hero.maxHp = G.hero.hp = 999; if (G.state !== 'play') G.setState('play');
      if ((G.room?.id || 'citadel') !== id) { if (id === 'citadel') G.startTransition(() => G.exitRoom({ x: -42, z: 2, a: 0 }, true)); else G.startTransition(() => G.enterRoom(id, null, true), [id]); }
      const t = performance.now(); await wait(300);
      while ((G.trans || (G.room?.id || 'citadel') !== id || G.gfxHold) && performance.now() - t < 120000) await wait(100);
      await wait(1500); return G.room?.id || 'citadel';
    };
  });
  const c = await context.newCDPSession(page); await c.send('HeapProfiler.enable');
  const arrays = async () => { for (let i = 0; i < 3; i++) { await c.send('HeapProfiler.collectGarbage'); await page.waitForTimeout(300); } return Math.round((await c.send('Runtime.getHeapUsage')).backingStorageSize / 1048576); };
  return { browser, page, arrays, go: (id) => page.evaluate((id) => go(id), id) };
}
const counts = (page) => page.evaluate(() => ({ letGo: SS.letGo, MB: +(SS.bytes / 1048576).toFixed(1), kept: SS.kept, again: SS.again, ms: +SS.ms.toFixed(1), builds: game.regions.log.length }));

if (on(1)) {
  const R = {};
  for (const [n, q] of [['new', ''], ['old', '&shapestore=old']]) {
    const G = await game(q, 'low'), at = []; for (const id of JOURNEY) at.push(await G.go(id));
    R[n] = { ...(await counts(G.page)), arrays: await G.arrays(), at: at.join() }; await G.browser.close();
  }
  const N = R.new, O = R.old;
  check('1 the page\'s arrays are smaller by most of what was let go', N.at === JOURNEY.join() && O.at === N.at && O.letGo === 0 && N.letGo > 2000 && O.arrays - N.arrays > N.MB * 0.6, R);
}

// every mesh of the place: its geometry's numbers, summed up, twice with a second of play between: one that changes by itself (water,
// a cloth) is left out by name; then one drawing of the standing moment
const LOOK = async () => {
  const G = game, root = G.room?.group || G.world.root;
  const sum = (a) => { const b = a.byteLength % 4 ? a : new Uint32Array(a.buffer, a.byteOffset, a.byteLength >> 2); let h = 2166136261; for (let i = 0; i < b.length; i++) h = Math.imul(h ^ b[i], 16777619); return (h >>> 0).toString(36); };
  const path = (window.pathOf = (o) => { const L = []; for (let q = o; q && L.length < 4; q = q.parent) L.push(q.name || q.userData?.src || q.type); return L.join('<'); });
  const all = () => { const M = new Map(); root.traverse((o) => { const g = o.isMesh && !o.isSkinnedMesh && o.geometry; if (g) M.set(o, `${path(o)} ${o.material?.name || o.material?.type || ''} ${Object.keys(g.attributes).sort().map((k) => (g.attributes[k].isInterleavedBufferAttribute ? 'i' : g.attributes[k].array.length + '.' + sum(g.attributes[k].array))).join()} ${g.index ? sum(g.index.array) : ''}`); }); return M; };
  const A = all(); await waitMs(1000); const B = all(), moving = new Set(); for (const [o, k] of A) if (B.has(o) && B.get(o) !== k) moving.add(path(o));
  return { list: [...B].filter(([o]) => !moving.has(path(o))).map(([, k]) => k).sort(), meshes: B.size, moving: [...moving] };
};
const SHOT = async () => {
  const G = game, RD = G.renderer.renderer, gl = RD.getContext(), RBD = RD.renderBufferDirect; G.testFreeze = true; await waitMs(200);
  for (const o of [G, G.env, G.world]) if (o.time != null) o.time = 300; const wx = G.weather; if (wx) { wx.sway = 0; } G.step(1 / 60);   // (the sun, the sea and the wind at one moment of their clocks)
  // (nobody and nothing that moves: two loads never stand at the same moment; the place itself, from one spot)
  const hid = []; const hide = (o) => { if (o?.visible) { o.visible = false; hid.push(o); } }; for (const a of [G.hero, ...G.npcs, ...G.enemies]) { hide(a.rig?.root); hide(a.shadow); } G.shadowCache.enabled = false;
  const P = G.hero.pos.clone(), S0 = G.room?.spawn, C = G.camera; if (S0) { P.x = S0.x; P.z = S0.z; } P.y = Math.round(P.y * 10) / 10;   // (a room's spot has no height of its own)
  C.position.set(P.x + 9, P.y + 7, P.z + 11); C.lookAt(P.x, P.y + 1, P.z);
  if (G.room && !G.room.outdoor) { const c = new (await import('three')).Box3().setFromObject(G.room.group).getCenter(P.clone()); C.position.set(P.x, P.y + 1.8, P.z); C.lookAt(c.x, P.y + 0.9, c.z); }   // (in a room: from the spot by its door over its middle)
  C.updateMatrixWorld(true);
  const W = gl.drawingBufferWidth, H = gl.drawingBufferHeight; let n;
  for (let i = 0; i < 4; i++) { n = { draws: 0, tris: 0, of: [] }; RD.shadowMap.needsUpdate = true; RD.renderBufferDirect = function (c, s, g, m, o, gr) { n.draws++; n.of.push(`${pathOf(o)} ${m.type} ${(g.index ? g.index.count : g.attributes.position?.count || 0) / 3}`); n.tris += (g.index ? g.index.count : g.attributes.position?.count || 0) / 3; return RBD.call(this, c, s, g, m, o, gr); }; try { G.renderer.render(); } finally { RD.renderBufferDirect = RBD; } }
  const b = new Uint8Array(W * H * 4); gl.readPixels(0, 0, W, H, gl.RGBA, gl.UNSIGNED_BYTE, b); for (const o of hid) o.visible = true; G.shadowCache.enabled = true; G.testFreeze = false;
  let s = ''; const small = []; for (let y = 0; y < H; y += 2) for (let x = 0; x < W; x += 2) { const i = (y * W + x) * 4; small.push(b[i], b[i + 1], b[i + 2]); } const u = Uint8Array.from(small); for (let i = 0; i < u.length; i += 32768) s += String.fromCharCode(...u.subarray(i, i + 32768));
  return { ...n, tris: Math.round(n.tris), W, H, px: btoa(s) };
};
const own = new Map(), late = [];   // (place → the pieces two loads of the old do not agree on, in any preset: built or moved by chance)
if (on(2)) for (const quality of (process.env.Q || 'low,medium,high').split(',')) {
  const R = {}, places = ['desert', 'zeelich', 'nbrhouse', 'house', 'citadel'];
  for (const [n, q] of [['new', ''], ['old', '&shapestore=old'], ['old2', '&shapestore=old']]) {
    const G = await game('&mergedrop=old' + q, quality); await G.go('office'); await G.go('tavern'); R[n] = {};
    for (const id of places) { await G.go(id); R[n][id] = { ...(await G.page.evaluate(LOOK)), ...(await G.page.evaluate(SHOT)) }; }
    R[n].counts = await counts(G.page); await G.browser.close();
  }
  const diff = (A, B) => { const M = new Map(); for (const k of A) M.set(k, (M.get(k) || 0) + 1); for (const k of B) M.set(k, (M.get(k) || 0) - 1); return [...M].filter(([, v]) => v).map(([k, v]) => `${v} ${k}`); };
  const cmp = (a, b) => { const A = Buffer.from(a.px, 'base64'), B = Buffer.from(b.px, 'base64'); let px = 0, lit = 0; for (let i = 0; i < A.length; i += 3) { if (Math.max(Math.abs(A[i] - B[i]), Math.abs(A[i + 1] - B[i + 1]), Math.abs(A[i + 2] - B[i + 2])) > 2) px++; if (A[i] + A[i + 1] + A[i + 2] > 60) lit++; } return { meshes: [a.meshes, b.meshes], numbers: diff(a.list, b.list).map((k) => k.slice(0, 90)), px, lit: +(lit / (A.length / 3)).toFixed(2), draws: [a.draws, b.draws], tris: [a.tris, b.tris], drawn: diff(a.of, b.of) }; };
  // (some pieces are built by chance, the statue's figures: a square of 32 pixels in which two loads of the old differ, and those beside it, say nothing)
  const squares = (a, b) => { const A = Buffer.from(a.px, 'base64'), B = Buffer.from(b.px, 'base64'), w = Math.ceil(a.W / 2), S = new Set(); for (let i = 0; i < A.length; i++) if (Math.abs(A[i] - B[i]) > 2) { const k = Math.floor(i / 3); S.add((Math.floor(Math.floor(k / w) / 32) << 8) + ((k % w) >> 5)); } return S; };
  let ok = R.new.counts.letGo > 1000, sum = {};
  for (const id of places) {
    const a = cmp(R.new[id], R.old[id]), b = cmp(R.old2[id], R.old[id]); console.log(`   ${quality} ${id}: new and old ${JSON.stringify(a)} | old and old ${JSON.stringify(b)} | by themselves ${R.new[id].moving.join(', ') || 'none'}`);
    const chance = squares(R.old2[id], R.old[id]), near = (k) => [-257, -256, -255, -1, 0, 1, 255, 256, 257].some((d) => chance.has(k + d)), elsewhere = [...squares(R.new[id], R.old[id])].filter((k) => !near(k)).length;
    const name = (k) => k.replace(/^-?\d+ /, '').split(/ [\d.]/)[0], O = own.get(id) || own.set(id, new Set()).get(id); for (const k of [...b.numbers, ...b.drawn]) O.add(name(k));
    late.push([id, [...a.numbers, ...a.drawn].map(name)]); ok &&= a.meshes[0] === a.meshes[1] && a.lit > 0.2 && !elsewhere; sum[id] = { px: a.px, pxOfTwoOlds: b.px, elsewhere, numbers: a.numbers.length, drawn: a.drawn.length, draws: a.draws[0], tris: a.tris[0] };
  }
  check(`2 ${quality}: as many meshes, the same picture`, ok, { ...sum, counts: R.new.counts });
}
if (on(2)) { const other = late.flatMap(([id, L]) => L.filter((k) => !own.get(id).has(k)).map((k) => id + ': ' + k)); check('2 the same numbers in every mesh, the same draws and triangles (but for what two loads of the old do not agree on)', late.length > 0 && !other.length, { other, theOldsOwn: Object.fromEntries([...own].map(([k, v]) => [k, [...v]])) }); }

if (on(3)) {
  const G = await game('', 'low', () => {
    const sum = (g) => { let h = 2166136261; const L = [...Object.keys(g.attributes).sort().map((k) => g.attributes[k]), g.index].filter(Boolean); for (const a of L) { const x = a.array, b = x.byteLength % 4 ? x : new Uint32Array(x.buffer, x.byteOffset, x.byteLength >> 2); for (let i = 0; i < b.length; i++) h = Math.imul(h ^ b[i], 16777619); } return (h >>> 0) + ' ' + L.length + JSON.stringify(g.userData); };
    const M = new Map(), T = (window.SPIED = { made: 0, again: 0, gone: 0, drawn: 0, changed: 0, goneChanged: [], againOther: [], keptSame: 0, againInPlay: 0 });
    window.__shapespy = (what, GC, key, g) => {
      T[what]++; let m = M.get(GC); if (!m) M.set(GC, m = new Map());
      if (what === 'made') m.set(key, sum(g)); if (what === 'again') { if (m.get(key) !== sum(g)) T.againOther.push(key); if (window.game?.state === 'play' && !game.trans && !game._loadingAreas && !game.preparing) T.againInPlay++; }
      if (what === 'gone' && m.get(key) !== sum(g)) T.goneChanged.push(key); if (what === 'changed' && m.get(key) === sum(g)) T.keptSame++;
    };
  });
  for (const id of JOURNEY) await G.go(id);
  const r = await G.page.evaluate(() => SPIED); await G.browser.close();
  check('3 none let go had been written into, and each made again has the first one\'s numbers', r.gone > 2000 && r.again > 100 && r.changed > 50 && !r.goneChanged.length && !r.againOther.length, r);
}
process.exit(done() ? 1 : 0);
